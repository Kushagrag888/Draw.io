import React from 'react';

export default function Leaderboard({ players }) {
  const sorted = [...players].sort((a, b) => (b.score || 0) - (a.score || 0));

  return (
    <div className="bg-slate-800/60 rounded-2xl border border-slate-700/50 overflow-hidden">
      <div className="p-3 border-b border-slate-700/50">
        <span className="text-slate-300 font-medium">Leaderboard</span>
      </div>
      <ol className="p-3 space-y-2">
        {sorted.map((p, i) => (
          <li
            key={p.id}
            className="flex items-center gap-3 py-1.5 px-2 rounded-lg bg-slate-900/50 text-slate-200"
          >
            <span className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
              {i + 1}
            </span>
            <span className="truncate flex-1 font-medium">{p.username}</span>
            <span className="text-amber-400 font-semibold flex-shrink-0">{p.score || 0}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
