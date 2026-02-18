const API_BASE = import.meta.env.VITE_API_URL || '';

export async function createRoom(username, options = {}) {
  const res = await fetch(`${API_BASE}/api/rooms/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: username.trim(),
      maxPlayers: options.maxPlayers ?? 8,
      isPrivate: options.isPrivate ?? false,
      wordDifficulty: options.wordDifficulty ?? 'medium',
    }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Failed to create room');
  }
  return res.json();
}

export async function joinRoom(roomCode, username) {
  const res = await fetch(`${API_BASE}/api/rooms/join`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ roomCode: roomCode.trim().toUpperCase(), username: username.trim() }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Failed to join room');
  }
  return res.json();
}

export async function getRoom(roomCode) {
  const res = await fetch(`${API_BASE}/api/rooms/${encodeURIComponent(roomCode)}`);
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Room not found');
  }
  return res.json();
}
