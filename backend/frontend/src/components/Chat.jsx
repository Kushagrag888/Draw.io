import React, { useState, useRef, useEffect } from 'react';
import { useGame } from '../context/GameContext';

export default function Chat({ playerId, isDrawer }) {
  const { messages, sendChat, sendGuess, gameState, wordLength, timeLeft } = useGame();
  const [input, setInput] = useState('');
  const [guessResult, setGuessResult] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(() => scrollToBottom(), [messages]);

  const { socket } = useGame();
  useEffect(() => {
    if (!socket) return;
    const onResult = (data) => setGuessResult(data);
    socket.on('guess_result', onResult);
    return () => socket.off('guess_result', onResult);
  }, [socket]);

  useEffect(() => {
    if (guessResult === null) return;
    const t = setTimeout(() => setGuessResult(null), 2000);
    return () => clearTimeout(t);
  }, [guessResult]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    if (gameState === 'playing' && !isDrawer) {
      sendGuess(text);
      setGuessResult(undefined);
    } else {
      sendChat(text);
    }
    setInput('');
  };

  const placeholder =
    gameState === 'playing' && !isDrawer
      ? `Guess the word (${wordLength || '?'} letters)...`
      : 'Type a message...';

  return (
    <div className="bg-slate-800/60 rounded-2xl border border-slate-700/50 overflow-hidden flex flex-col max-h-[320px]">
      <div className="p-3 border-b border-slate-700/50 flex items-center justify-between">
        <span className="text-slate-300 font-medium">Chat</span>
        {gameState === 'playing' && !isDrawer && (
          <span className="text-amber-400 text-sm font-medium">{timeLeft}s</span>
        )}
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-2 min-h-[120px] max-h-[200px]">
        {messages.length === 0 && (
          <p className="text-slate-500 text-sm">No messages yet. Say hi or guess the word!</p>
        )}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`text-sm ${msg.isSystem ? 'text-slate-400 italic' : 'text-slate-200'}`}
          >
            {!msg.isSystem && <span className="font-semibold text-indigo-300">{msg.username}: </span>}
            {msg.text}
          </div>
        ))}
        {guessResult !== undefined && guessResult !== null && (
          <div
            className={`text-sm font-medium ${guessResult.correct ? 'text-green-400' : 'text-red-400'}`}
          >
            {guessResult.correct ? `Correct! +${guessResult.points} pts` : 'Wrong guess'}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSubmit} className="p-3 border-t border-slate-700/50">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value.slice(0, 200))}
          placeholder={placeholder}
          maxLength={200}
          className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-600 text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm"
        />
      </form>
    </div>
  );
}
