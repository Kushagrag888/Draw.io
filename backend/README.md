# draw.io - MERN Stack

Production-ready multiplayer draw-and-guess game using React, Node.js, Express, MongoDB, and Socket.io.

## Features

- **Multiplayer rooms**: Create or join via 6-character room code, max 8 players
- **Drawing**: Real-time synchronized canvas; one drawer per round with brush color/size and clear
- **Guessing**: Chat-style guesses; correct guess awards points; leaderboard updates in real time
- **Game flow**: Turn-based rounds, 60s timer per round, drawer rotation, word revealed at round end
- **Chat**: Real-time chat and system messages (joined, left, correct guess)
- **Edge cases**: Drawer disconnect triggers new round; empty rooms are deleted; room full handling

## Tech Stack

- **Frontend**: React 18, Vite, TailwindCSS, React Router, Socket.io-client
- **Backend**: Node.js, Express, MongoDB (Mongoose), Socket.io
- **Real-time**: Socket.io for drawing, chat, and game events

## Project Structure

```
backend/
  controllers/roomController.js
  models/Room.js, User.js
  routes/room.js
  socket/index.js          # Socket.io handlers
  utils/words.js, roomCode.js
  server.js

frontend/
  src/
    components/   Canvas, Chat, Controls, Leaderboard, PlayerList
    context/      GameContext.jsx
    pages/        Home, GameRoom
    services/     api.js, socket.js
    App.jsx, main.jsx
```

## Setup

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

### 1. Clone and install

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Environment variables

**Backend** (`backend/.env`):

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/draw.io
CLIENT_URL=http://localhost:3000
```

**Frontend** (`frontend/.env`):  
For local dev you can leave empty (Vite proxies to backend). For production, set:

```env
VITE_API_URL=https://your-api.com
VITE_SOCKET_URL=https://your-api.com
```

### 3. Run locally

**Terminal 1 – Backend**

```bash
cd backend
npm run dev
```

Runs on `http://localhost:5000`. Ensure MongoDB is running.

**Terminal 2 – Frontend**

```bash
cd frontend
npm run dev
```

Runs on `http://localhost:3000`. Vite proxies `/api` and `/socket.io` to the backend.

### 4. Play

1. Open `http://localhost:3000`
2. Create a room (username + optional settings) or join with a room code
3. Share the room code; when 2+ players are in, click **Start Game**
4. Drawer sees the word and draws; others guess in chat. Next round starts automatically (or after 60s).

## API

- `POST /api/rooms/create` – Body: `{ username, maxPlayers?, isPrivate?, wordDifficulty? }` → `{ roomCode, playerId, room }`
- `POST /api/rooms/join` – Body: `{ roomCode, username }` → `{ roomCode, playerId, room }`
- `GET /api/rooms/:roomCode` – Get room details

## Socket.io Events

| Client → Server   | Server → Client   |
|-------------------|-------------------|
| `join_room`       | `room_joined`     |
| `start_game`      | `round_start`     |
| `draw`            | `draw`            |
| `guess`           | `guess_result`, `guess_correct`, `round_end` |
| `clear_canvas`    | `clear_canvas`    |
| `chat_message`    | `chat_message`    |
| `next_turn`       | (triggers round)  |
| `end_game`        | `game_ended`      |
| (disconnect)      | `player_left`     |

Drawer also receives `drawer_word` with the current word.

## Deployment

### Backend (e.g. Railway, Render, Heroku)

1. Set env: `MONGODB_URI`, `CLIENT_URL` (your frontend URL), `PORT` (if required).
2. Build/start: `npm start` (uses `server.js`).
3. Ensure the process listens on `process.env.PORT`.

### Frontend (e.g. Vercel, Netlify)

1. Set env: `VITE_API_URL` and `VITE_SOCKET_URL` to your backend URL (e.g. `https://your-api.railway.app`).
2. Build: `npm run build`. Deploy the `dist/` folder.
3. Backend `CLIENT_URL` must include your frontend origin for CORS and Socket.io.

### MongoDB

- Use MongoDB Atlas and set `MONGODB_URI` to your Atlas connection string (with network access and DB user).

### Notes

- Same-origin: If frontend and backend are on the same domain (e.g. reverse proxy), you can keep `VITE_SOCKET_URL` empty and set `CLIENT_URL` to that origin.
- WebSockets: Ensure your host allows WebSockets for Socket.io (most do by default).
- HTTPS: Use HTTPS in production for both frontend and backend.

## Bonus features included

- Word difficulty (easy / medium / hard) when creating a room
- Max players 2–8
- Server-side round timer (round ends after 60s if no one guesses)
- Drawer leave handling (round ends, next round starts after 3s)
# Draw.io
