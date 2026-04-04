import React, { useEffect, useRef, useMemo } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import Canvas from '../components/Canvas';
import Chat from '../components/Chat';
import PlayerList from '../components/PlayerList';
import Leaderboard from '../components/Leaderboard';
import Controls from '../components/Controls';

export default function GameRoom() {
  const { roomCode } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const {
    room,
    players = [],            // ✅ fix: prevent undefined crash
    gameState,
    joinRoomSocket,
    startGame,
    connected,
    error,
    roundEndWord,
    nextRoundIn,
    drawerLeft,
    currentWord,
  } = useGame();

  const joinedRef = useRef(false);

  // ✅ fix: safely extract state
  const playerId = location.state?.playerId;
  const username = location.state?.username || '';

  /**
   * Join room only once when socket connects
   */
  useEffect(() => {
    if (!roomCode || !playerId) {
      navigate('/', { replace: true });
      return;
    }

    if (connected && !joinedRef.current) {
      joinedRef.current = true;
      joinRoomSocket(roomCode, playerId, username);
    }
  }, [connected, roomCode, playerId, username, joinRoomSocket, navigate]);

  /**
   * Handle room errors
   */
  useEffect(() => {
    if (
      error === 'Room not found' ||
      error === 'Player not in this room'
    ) {
      navigate('/', { replace: true });
    }
  }, [error, navigate]);

  /**
   * ✅ fix: useMemo prevents recalculation on every render
   */
  const isDrawer = useMemo(() => {
    return players.some(
      (p) => p.id === playerId && p.isDrawer
    );
  }, [players, playerId]);

  /**
   * ✅ fix: safe start condition
   */
  const canStart = useMemo(() => {
    return (
      gameState === 'waiting' &&
      players.filter((p) => p.isConnected).length >= 2
    );
  }, [gameState, players]);

  return (
    <div className="min-h-screen p-4 lg:p-6">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">

            <button
              type="button"
              onClick={() => navigate('/')}
              className="text-slate-400 hover:text-white transition"
            >
              Back
            </button>

            <h1 className="text-xl font-bold text-white">
              Room: {roomCode}
            </h1>

            {!connected && (
              <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 text-sm">
                Reconnecting...
              </span>
            )}

          </div>
        </header>

        {/* Round End / Game End Modal */}
        {(gameState === 'round_end' || gameState === 'finished') && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">

            <div className="bg-slate-800 rounded-xl p-6 max-w-md w-full text-center">

              {gameState === 'finished' ? (
                <>
                  <h2 className="text-2xl font-bold mb-4">
                    Game Over
                  </h2>

                  <Leaderboard players={players} />

                  <button
                    onClick={() => navigate('/')}
                    className="mt-4 bg-indigo-600 px-4 py-2 rounded"
                  >
                    Back to Home
                  </button>
                </>
              ) : (
                <>
                  <h2 className="text-xl font-bold mb-2">
                    Round Over
                  </h2>

                  {drawerLeft ? (
                    <p>Drawer left</p>
                  ) : (
                    <>
                      <p>Word was:</p>
                      <p className="font-bold text-indigo-400">
                        {roundEndWord}
                      </p>
                    </>
                  )}

                  <p>Next round in {nextRoundIn}s</p>
                </>
              )}

            </div>
          </div>
        )}

        {/* Main layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

          {/* Canvas + Chat */}
          <div className="lg:col-span-2 space-y-4">

            <div className="bg-slate-800 rounded-xl">

              <div className="p-3 flex justify-between">

                <span>
                  {gameState === 'playing' &&
                    (isDrawer
                      ? 'You are drawing'
                      : 'Guess the word')}
                </span>

                {isDrawer &&
                  currentWord &&
                  gameState === 'playing' && (
                    <span>
                      Word: {currentWord}
                    </span>
                  )}

                {canStart && (
                  <button
                    onClick={startGame}
                    className="bg-green-600 px-3 py-1 rounded"
                  >
                    Start Game
                  </button>
                )}

              </div>

              <Canvas isDrawer={isDrawer} />

              {isDrawer && <Controls />}

            </div>

            <Chat
              playerId={playerId}
              isDrawer={isDrawer}
            />

          </div>

          {/* Sidebar */}
          <div>

            <PlayerList
              players={players}
              currentPlayerId={playerId}
              gameState={gameState}
            />

            <Leaderboard players={players} />

          </div>

        </div>

      </div>
    </div>
  );
}