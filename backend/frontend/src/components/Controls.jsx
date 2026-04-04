import React from 'react';
import { useGame } from '../context/GameContext';

const COLORS = [
  '#000000', '#ffffff', '#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899',
];
const SIZES = [2, 4, 6, 8, 12, 16];

export default function Controls() {
  const { brushColor, brushSize, setBrush, clearCanvas } = useGame();

  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="flex items-center gap-2">
        <span className="text-sm text-slate-400 font-medium">Color</span>
        <div className="flex gap-1.5 flex-wrap">
          {COLORS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => setBrush(color, brushSize)}
              className={`w-8 h-8 rounded-full border-2 transition ${
                brushColor === color ? 'border-white scale-110' : 'border-slate-600 hover:border-slate-500'
              }`}
              style={{ backgroundColor: color }}
              aria-label={`Color ${color}`}
            />
          ))}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm text-slate-400 font-medium">Size</span>
        <div className="flex gap-1">
          {SIZES.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => setBrush(brushColor, size)}
              className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-medium transition ${
                brushSize === size
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={clearCanvas}
        className="ml-auto px-4 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-medium text-sm transition"
      >
        Clear
      </button>
    </div>
  );
}
