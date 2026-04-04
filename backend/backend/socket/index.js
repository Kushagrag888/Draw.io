const Room = require('../models/Room');
const { getWordByDifficulty } = require('../utils/words');

const ROOM_CODE_LENGTH = 6;
const ROUND_TIME = 60;
const POINTS_CORRECT_GUESS = 100;
const POINTS_DRAWER_WIN = 50;
const roundTimers = new Map();

function getRemainingSeconds(room) {
  if (!room.roundStartTime || room.gameState !== 'playing') return 0;
  const elapsed = (Date.now() - new Date(room.roundStartTime).getTime()) / 1000;
  return Math.max(0, Math.ceil((room.roundTime || ROUND_TIME) - elapsed));
}

async function startNextRound(io, roomCode) {
  const room = await Room.findOne({ roomCode }).exec();
  if (!room || room.players.length === 0) return null;
  const connected = room.players.filter((p) => p.isConnected);
  if (connected.length < 2) {
    room.gameState = 'waiting';
    await room.save();
    io.to(roomCode).emit('game_state', { gameState: 'waiting', players: room.players });
    return room;
  }
  let nextIndex = room.currentDrawerIndex + 1;
  if (nextIndex >= room.players.length) nextIndex = 0;
  const drawer = room.players[nextIndex];
  if (!drawer.isConnected) {
    const skipTo = room.players.findIndex((p, i) => i > nextIndex && p.isConnected);
    if (skipTo >= 0) nextIndex = skipTo;
    else nextIndex = room.players.findIndex((p) => p.isConnected);
    if (nextIndex < 0) nextIndex = 0;
  }
  room.currentDrawerIndex = nextIndex;
  room.players.forEach((p, i) => {
    p.isDrawer = i === nextIndex;
  });
  room.currentWord = getWordByDifficulty(room.wordDifficulty);
  room.gameState = 'playing';
  room.roundStartTime = new Date();
  await room.save();
  const drawerPlayer = room.players[nextIndex];
  io.to(roomCode).emit('round_start', {
    drawer: drawerPlayer,
    wordLength: room.currentWord.length,
    roundTime: room.roundTime || ROUND_TIME,
    players: room.players,
  });
  io.to(drawerPlayer.socketId).emit('drawer_word', { word: room.currentWord });
  io.to(roomCode).emit('clear_canvas', {});

  const ms = (room.roundTime || ROUND_TIME) * 1000;
  if (roundTimers.has(roomCode)) clearTimeout(roundTimers.get(roomCode));
  roundTimers.set(
    roomCode,
    setTimeout(async () => {
      roundTimers.delete(roomCode);
      const r = await Room.findOne({ roomCode }).exec();
      if (!r || r.gameState !== 'playing') return;
      const word = r.currentWord;
      r.gameState = 'round_end';
      r.currentWord = null;
      await r.save();
      io.to(roomCode).emit('round_end', {
        word: word || '',
        players: r.players,
        nextRoundIn: 3,
      });
      setTimeout(() => startNextRound(io, roomCode), 3000);
    }, ms)
  );
  return room;
}

function initializeSocket(io) {
  io.on('connection', (socket) => {
    socket.on('join_room', async (payload) => {
      const { roomCode, playerId, username } = payload || {};
      if (!roomCode || !playerId) {
        socket.emit('error', { message: 'Room code and player ID required' });
        return;
      }
      const code = String(roomCode).trim().toUpperCase();
      const room = await Room.findOne({ roomCode: code }).exec();
      if (!room) {
        socket.emit('error', { message: 'Room not found' });
        return;
      }
      const player = room.players.find((p) => p.id === playerId);
      if (!player) {
        socket.emit('error', { message: 'Player not in this room' });
        return;
      }
      player.socketId = socket.id;
      player.isConnected = true;
      if (username && username.trim()) player.username = username.trim().substring(0, 20);
      await room.save();
      socket.join(code);
      socket.roomCode = code;
      socket.playerId = playerId;

      io.to(code).emit('player_joined', {
        player: player,
        players: room.players,
        message: `${player.username} joined the game`,
      });
      socket.emit('room_joined', {
        room,
        youAreDrawer: player.isDrawer,
        word: player.isDrawer ? room.currentWord : undefined,
      });
    });

    socket.on('start_game', async () => {
      const code = socket.roomCode;
      if (!code) return;
      const room = await Room.findOne({ roomCode: code }).exec();
      if (!room) return;
      const player = room.players.find((p) => p.socketId === socket.id);
      if (!player) return;
      if (room.gameState !== 'waiting') return;
      if (room.players.filter((p) => p.isConnected).length < 2) {
        socket.emit('error', { message: 'Need at least 2 players to start' });
        return;
      }
      await startNextRound(io, code);
    });

    socket.on('draw', (data) => {
      const code = socket.roomCode;
      if (!code) return;
      socket.to(code).emit('draw', data);
    });

    socket.on('guess', async (data) => {
      const code = socket.roomCode;
      if (!code) return;
      const { guess } = data || {};
      if (!guess || typeof guess !== 'string') return;
      const room = await Room.findOne({ roomCode: code }).exec();
      if (!room || room.gameState !== 'playing') return;
      const player = room.players.find((p) => p.socketId === socket.id);
      if (!player || player.isDrawer) return;
      const normalized = guess.trim().toLowerCase();
      const correct = room.currentWord.trim().toLowerCase();
      if (normalized !== correct) {
        socket.emit('guess_result', { correct: false, guess: guess.trim() });
        return;
      }
      const timeLeft = getRemainingSeconds(room);
      const points = Math.max(10, POINTS_CORRECT_GUESS + timeLeft);
      player.score += points;
      const drawer = room.players.find((p) => p.isDrawer);
      if (drawer) drawer.score += POINTS_DRAWER_WIN;
      await room.save();
      io.to(code).emit('guess_correct', {
        player,
        guess: guess.trim(),
        points,
        players: room.players,
        message: `${player.username} guessed correctly! +${points} points`,
      });
      socket.emit('guess_result', { correct: true, guess: guess.trim(), points });
      room.gameState = 'round_end';
      room.currentWord = null;
      await room.save();
      if (roundTimers.has(code)) {
        clearTimeout(roundTimers.get(code));
        roundTimers.delete(code);
      }
      io.to(code).emit('round_end', {
        word: correct,
        players: room.players,
        nextRoundIn: 3,
      });
      setTimeout(() => startNextRound(io, code), 3000);
    });

    socket.on('next_turn', async () => {
      const code = socket.roomCode;
      if (!code) return;
      await startNextRound(io, code);
    });

    socket.on('clear_canvas', () => {
      const code = socket.roomCode;
      if (!code) return;
      io.to(code).emit('clear_canvas', {});
    });

    socket.on('chat_message', async (data) => {
      const code = socket.roomCode;
      if (!code) return;
      const room = await Room.findOne({ roomCode: code }).exec();
      const player = room?.players.find((p) => p.socketId === socket.id);
      if (!player) return;
      const text = (data?.text || '').toString().trim().slice(0, 200);
      if (!text) return;
      io.to(code).emit('chat_message', {
        id: player.id,
        username: player.username,
        text,
        isSystem: false,
      });
    });

    socket.on('end_game', async () => {
      const code = socket.roomCode;
      if (!code) return;
      const room = await Room.findOne({ roomCode: code }).exec();
      if (!room) return;
      room.gameState = 'finished';
      await room.save();
      io.to(code).emit('game_ended', { players: room.players });
    });

    socket.on('disconnect', async () => {
      const code = socket.roomCode;
      if (!code) return;
      const room = await Room.findOne({ roomCode: code }).exec();
      if (!room) return;
      const player = room.players.find((p) => p.socketId === socket.id);
      if (!player) return;
      player.socketId = null;
      player.isConnected = false;
      const wasDrawer = player.isDrawer;
      await room.save();
      io.to(code).emit('player_left', {
        player,
        players: room.players,
        message: `${player.username} left the game`,
      });
      if (room.players.every((p) => !p.isConnected)) {
        await Room.deleteOne({ roomCode: code }).exec();
        return;
      }
      if (wasDrawer && room.gameState === 'playing') {
        room.gameState = 'round_end';
        await room.save();
        if (roundTimers.has(code)) {
          clearTimeout(roundTimers.get(code));
          roundTimers.delete(code);
        }
        io.to(code).emit('round_end', {
          word: room.currentWord,
          players: room.players,
          drawerLeft: true,
          nextRoundIn: 3,
        });
        setTimeout(() => startNextRound(io, code), 3000);
      }
    });
  });
}

module.exports = { initializeSocket };
