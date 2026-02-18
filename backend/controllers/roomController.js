const Room = require('../models/Room');
const { generateRoomCode } = require('../utils/roomCode');

async function createRoom(req, res) {
  try {
    const { username, maxPlayers = 8, isPrivate = false, wordDifficulty = 'medium' } = req.body;
    if (!username || !username.trim()) {
      return res.status(400).json({ error: 'Username is required' });
    }
    let roomCode = generateRoomCode();
    let exists = await Room.findOne({ roomCode });
    while (exists) {
      roomCode = generateRoomCode();
      exists = await Room.findOne({ roomCode });
    }
    const playerId = `p_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    const room = new Room({
      roomCode,
      maxPlayers: Math.min(Math.max(2, maxPlayers), 8),
      isPrivate,
      wordDifficulty,
      players: [{
        id: playerId,
        username: username.trim().substring(0, 20),
        score: 0,
        isDrawer: false,
        isConnected: false,
      }],
    });
    await room.save();
    res.status(201).json({
      roomCode,
      playerId,
      room: room.toJSON(),
    });
  } catch (err) {
    console.error('Create room error:', err);
    res.status(500).json({ error: 'Failed to create room' });
  }
}

async function joinRoom(req, res) {
  try {
    const { roomCode, username } = req.body;
    if (!roomCode || !username || !username.trim()) {
      return res.status(400).json({ error: 'Room code and username are required' });
    }
    const code = String(roomCode).trim().toUpperCase();
    const room = await Room.findOne({ roomCode: code });
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }
    if (room.players.length >= room.maxPlayers) {
      return res.status(400).json({ error: 'Room is full' });
    }
    const name = username.trim().substring(0, 20);
    const taken = room.players.some((p) => p.username.toLowerCase() === name.toLowerCase());
    if (taken) {
      return res.status(400).json({ error: 'Username already taken in this room' });
    }
    const playerId = `p_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    room.players.push({
      id: playerId,
      username: name,
      score: 0,
      isDrawer: false,
      isConnected: false,
    });
    await room.save();
    res.status(200).json({
      roomCode: code,
      playerId,
      room: room.toJSON(),
    });
  } catch (err) {
    console.error('Join room error:', err);
    res.status(500).json({ error: 'Failed to join room' });
  }
}

async function getRoom(req, res) {
  try {
    const { roomCode } = req.params;
    const room = await Room.findOne({ roomCode: roomCode.toUpperCase() });
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }
    res.json(room);
  } catch (err) {
    console.error('Get room error:', err);
    res.status(500).json({ error: 'Failed to get room' });
  }
}

module.exports = { createRoom, joinRoom, getRoom };
