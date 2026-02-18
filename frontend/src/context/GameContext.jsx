import React, { createContext, useContext, useReducer, useCallback, useEffect, useRef } from 'react';
import { createSocket } from '../services/socket';

const GameContext = createContext(null);

const initialState = {
  socket: null,
  connected: false,
  roomCode: null,
  playerId: null,
  username: null,
  room: null,
  players: [],
  gameState: 'waiting',
  drawer: null,
  currentWord: null,
  wordLength: null,
  roundTime: 60,
  roundStartTime: null,
  timeLeft: 60,
  isDrawer: false,
  messages: [],
  error: null,
  roundEndWord: null,
  nextRoundIn: null,
  drawerLeft: false,
  brushColor: '#000000',
  brushSize: 4,
};

function gameReducer(state, action) {
  switch (action.type) {
    case 'SET_SOCKET':
      return { ...state, socket: action.payload };
    case 'SET_CONNECTED':
      return { ...state, connected: action.payload };
    case 'SET_ROOM':
      return {
        ...state,
        roomCode: action.payload?.roomCode ?? state.roomCode,
        room: action.payload ?? state.room,
        players: action.payload?.players ?? state.players,
        gameState: action.payload?.gameState ?? state.gameState,
      };
    case 'SET_PLAYERS':
      return { ...state, players: action.payload };
    case 'SET_GAME_STATE':
      return { ...state, gameState: action.payload };
    case 'ROUND_START':
      return {
        ...state,
        gameState: 'playing',
        drawer: action.payload.drawer,
        wordLength: action.payload.wordLength,
        roundTime: action.payload.roundTime ?? 60,
        roundStartTime: Date.now(),
        players: action.payload.players ?? state.players,
        roundEndWord: null,
        nextRoundIn: null,
        drawerLeft: false,
      };
    case 'DRAWER_WORD':
      return { ...state, currentWord: action.payload.word, isDrawer: true };
    case 'SET_TIME_LEFT':
      return { ...state, timeLeft: action.payload };
    case 'ROUND_END':
      return {
        ...state,
        gameState: 'round_end',
        roundEndWord: action.payload.word,
        players: action.payload.players ?? state.players,
        nextRoundIn: action.payload.nextRoundIn ?? 3,
        drawerLeft: action.payload.drawerLeft ?? false,
        currentWord: null,
        isDrawer: false,
      };
    case 'GUESS_CORRECT':
      return {
        ...state,
        players: action.payload.players ?? state.players,
        messages: [
          ...state.messages,
          { id: Date.now(), username: 'System', text: action.payload.message, isSystem: true },
        ],
      };
    case 'ADD_MESSAGE':
      return {
        ...state,
        messages: [...state.messages, { ...action.payload, id: action.payload.id || Date.now() }],
      };
    case 'PLAYER_JOINED':
    case 'PLAYER_LEFT':
      return {
        ...state,
        players: action.payload.players ?? state.players,
        messages: [
          ...state.messages,
          { id: Date.now(), username: 'System', text: action.payload.message, isSystem: true },
        ],
      };
    case 'GAME_ENDED':
      return {
        ...state,
        gameState: 'finished',
        players: action.payload.players ?? state.players,
      };
    case 'CLEAR_CANVAS':
      return { ...state };
    case 'SET_BRUSH':
      return {
        ...state,
        brushColor: action.payload.color ?? state.brushColor,
        brushSize: action.payload.size ?? state.brushSize,
      };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    case 'JOIN_SUCCESS':
      return {
        ...state,
        roomCode: action.payload.room?.roomCode ?? state.roomCode,
        room: action.payload.room ?? state.room,
        players: action.payload.room?.players ?? state.players,
        isDrawer: action.payload.youAreDrawer ?? false,
        currentWord: action.payload.word,
      };
    case 'RESET':
      return { ...initialState, socket: state.socket, connected: state.connected };
    default:
      return state;
  }
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const socketRef = useRef(null);
  const timerRef = useRef(null);

  const connectSocket = useCallback(() => {
    if (socketRef.current?.connected) return socketRef.current;
    const socket = createSocket();
    socketRef.current = socket;
    socket.on('connect', () => dispatch({ type: 'SET_CONNECTED', payload: true }));
    socket.on('disconnect', () => dispatch({ type: 'SET_CONNECTED', payload: false }));
    socket.on('error', (data) => dispatch({ type: 'SET_ERROR', payload: data?.message || 'Error' }));
    socket.on('room_joined', (data) => dispatch({ type: 'JOIN_SUCCESS', payload: data }));
    socket.on('player_joined', (data) => dispatch({ type: 'PLAYER_JOINED', payload: data }));
    socket.on('player_left', (data) => dispatch({ type: 'PLAYER_LEFT', payload: data }));
    socket.on('round_start', (data) => dispatch({ type: 'ROUND_START', payload: data }));
    socket.on('drawer_word', (data) => dispatch({ type: 'DRAWER_WORD', payload: data }));
    socket.on('round_end', (data) => dispatch({ type: 'ROUND_END', payload: data }));
    socket.on('guess_correct', (data) => dispatch({ type: 'GUESS_CORRECT', payload: data }));
    socket.on('chat_message', (data) => dispatch({ type: 'ADD_MESSAGE', payload: data }));
    socket.on('game_ended', (data) => dispatch({ type: 'GAME_ENDED', payload: data }));
    socket.on('game_state', (data) => {
      dispatch({ type: 'SET_GAME_STATE', payload: data.gameState });
      if (data.players) dispatch({ type: 'SET_PLAYERS', payload: data.players });
    });
    dispatch({ type: 'SET_SOCKET', payload: socket });
    return socket;
  }, []);

  useEffect(() => {
    connectSocket();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [connectSocket]);

  useEffect(() => {
    if (state.gameState !== 'playing' || !state.roundTime) return;
    const start = state.roundStartTime || Date.now();
    const tick = () => {
      const elapsed = (Date.now() - start) / 1000;
      const left = Math.max(0, Math.ceil((state.roundTime || 60) - elapsed));
      dispatch({ type: 'SET_TIME_LEFT', payload: left });
      if (left <= 0 && timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
    tick();
    timerRef.current = setInterval(tick, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [state.gameState, state.roundTime, state.roundStartTime]);

  const joinRoomSocket = useCallback(
    (roomCode, playerId, username) => {
      const socket = state.socket || socketRef.current;
      if (!socket) return;
      dispatch({ type: 'CLEAR_ERROR' });
      socket.emit('join_room', { roomCode, playerId, username });
    },
    [state.socket]
  );

  const startGame = useCallback(() => {
    state.socket?.emit('start_game');
  }, [state.socket]);

  const sendDraw = useCallback(
    (data) => {
      state.socket?.emit('draw', data);
    },
    [state.socket]
  );

  const sendGuess = useCallback(
    (guess) => {
      state.socket?.emit('guess', { guess });
    },
    [state.socket]
  );

  const sendChat = useCallback(
    (text) => {
      state.socket?.emit('chat_message', { text });
    },
    [state.socket]
  );

  const clearCanvas = useCallback(() => {
    state.socket?.emit('clear_canvas');
  }, [state.socket]);

  const nextTurn = useCallback(() => {
    state.socket?.emit('next_turn');
  }, [state.socket]);

  const endGame = useCallback(() => {
    state.socket?.emit('end_game');
  }, [state.socket]);

  const clearError = useCallback(() => dispatch({ type: 'CLEAR_ERROR' }), []);

  const setBrush = useCallback((color, size) => {
    dispatch({ type: 'SET_BRUSH', payload: { color, size } });
  }, []);

  const value = {
    ...state,
    connectSocket,
    joinRoomSocket,
    startGame,
    sendDraw,
    sendGuess,
    sendChat,
    clearCanvas,
    nextTurn,
    endGame,
    clearError,
    setBrush,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
