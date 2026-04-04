const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema({
  id: { type: String, required: true },
  username: { type: String, required: true },
  socketId: { type: String, default: null },
  score: { type: Number, default: 0 },
  isDrawer: { type: Boolean, default: false },
  isConnected: { type: Boolean, default: true },
}, { _id: false });

const roomSchema = new mongoose.Schema({
  roomCode: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
  },
  players: [playerSchema],
  maxPlayers: {
    type: Number,
    default: 8,
  },
  currentDrawerIndex: {
    type: Number,
    default: -1,
  },
  currentWord: {
    type: String,
    default: null,
  },
  gameState: {
    type: String,
    enum: ['waiting', 'playing', 'round_end', 'finished'],
    default: 'waiting',
  },
  roundTime: {
    type: Number,
    default: 60,
  },
  roundStartTime: {
    type: Date,
    default: null,
  },
  wordDifficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium',
  },
  isPrivate: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Room', roomSchema);
