import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createRoom, joinRoom } from '../services/api';
import { useGame } from '../context/GameContext';

export default function Home() {
  const navigate = useNavigate();
  const { joinRoomSocket, connectSocket, error, clearError } = useGame();
  const [mode, setMode] = useState('create');
  const [username, setUsername] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [createOptions, setCreateOptions] = useState({
    maxPlayers: 8,
    wordDifficulty: 'medium',
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!username.trim()) return;
    setLoading(true);
    clearError();
    try {
      connectSocket();
      const { roomCode: code, playerId, room } = await createRoom(username, createOptions);
      joinRoomSocket(code, playerId, username.trim());
      navigate(`/room/${code}`, { state: { playerId, username: username.trim(), room } });
    } catch (err) {
      clearError();
      setLoading(false);
      alert(err.message || 'Failed to create room');
      return;
    }
    setLoading(false);
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!username.trim() || !roomCode.trim()) return;
    setLoading(true);
    clearError();
    try {
      connectSocket();
      const { roomCode: code, playerId } = await joinRoom(roomCode.trim(), username.trim());
      joinRoomSocket(code, playerId, username.trim());
      navigate(`/room/${code}`, { state: { playerId, username: username.trim() } });
    } catch (err) {
      setLoading(false);
      alert(err.message || 'Failed to join room');
      return;
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <div className="text-center mb-10">
        <h1 className="text-5xl font-extrabold bg-gradient-to-r from-amber-300 via-orange-400 to-rose-400 bg-clip-text text-transparent drop-shadow-lg">
          draw.io
        </h1>
        <p className="text-slate-400 mt-2 text-lg">Draw & Guess with friends</p>
      </div>

      <div className="w-full max-w-md bg-slate-800/60 backdrop-blur rounded-2xl shadow-xl border border-slate-700/50 p-8">
        <div className="flex rounded-xl bg-slate-900/80 p-1 mb-6">
          <button
            type="button"
            onClick={() => setMode('create')}
            className={`flex-1 py-2.5 rounded-lg font-semibold transition-all ${
              mode === 'create' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Create Room
          </button>
          <button
            type="button"
            onClick={() => setMode('join')}
            className={`flex-1 py-2.5 rounded-lg font-semibold transition-all ${
              mode === 'join' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Join Room
          </button>
        </div>

        <form onSubmit={mode === 'create' ? handleCreate : handleJoin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value.slice(0, 20))}
              placeholder="Your name"
              maxLength={20}
              className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-600 text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              required
            />
          </div>

          {mode === 'join' && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Room Code</label>
              <input
                type="text"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase().slice(0, 6))}
                placeholder="ABCD12"
                maxLength={6}
                className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-600 text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none uppercase tracking-widest"
                required
              />
            </div>
          )}

          {mode === 'create' && (
            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Max Players</label>
                <select
                  value={createOptions.maxPlayers}
                  onChange={(e) => setCreateOptions((o) => ({ ...o, maxPlayers: Number(e.target.value) }))}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-600 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  {[2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <option key={n} value={n}>
                      {n} players
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Word Difficulty</label>
                <select
                  value={createOptions.wordDifficulty}
                  onChange={(e) => setCreateOptions((o) => ({ ...o, wordDifficulty: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-600 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>
          )}

          {error && (
            <div className="text-red-400 text-sm bg-red-900/30 rounded-lg px-3 py-2">{error}</div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 font-bold text-white shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {loading ? 'Connecting...' : mode === 'create' ? 'Create Room' : 'Join Room'}
          </button>
        </form>
      </div>
    </div>
  );
}
