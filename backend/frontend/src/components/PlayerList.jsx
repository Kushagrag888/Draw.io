import React from 'react';

export default function PlayerList({ players, currentPlayerId, gameState }) {
  const connected = players.filter((p) => p.isConnected);
  const drawer = players.find((p) => p.isDrawer);

  return (
    <div className="bg-slate-800/60 rounded-2xl border border-slate-700/50 overflow-hidden">
      <div className="p-3 border-b border-slate-700/50">
        <span className="text-slate-300 font-medium">Players</span>
        <span className="text-slate-500 text-sm ml-2">({connected.length} online)</span>
      </div>
      <ul className="p-3 space-y-2 max-h-[240px] overflow-y-auto">
        {players.map((p) => (
          <li
            key={p.id}
            className={`flex items-center gap-2 py-1.5 px-2 rounded-lg ${
              p.id === currentPlayerId ? 'bg-indigo-600/30 text-white' : 'text-slate-300'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full flex-shrink-0 ${
                p.isConnected ? 'bg-green-500' : 'bg-slate-500'
              }`}
              title={p.isConnected ? 'Online' : 'Offline'}
            />
            <span className="font-medium truncate flex-1">{p.username}</span>
            {p.isDrawer && (
              <span className="text-amber-400 text-xs font-semibold flex-shrink-0">Drawing</span>
            )}
            {p.id === currentPlayerId && (
              <span className="text-indigo-300 text-xs flex-shrink-0">You</span>
            )}
          </li>
        ))}
      </ul>
      {gameState === 'waiting' && connected.length >= 2 && (
        <p className="p-3 text-slate-400 text-sm border-t border-slate-700/50">
          Ready to start! Click &quot;Start Game&quot; when everyone is in.
        </p>
      )}
    </div>
  );
}
