# StarMusic - Frontend

Music streaming web application built with React. This is the frontend part of StarMusic full-stack app.

## Features
- Home page loads songs from Backend API (not static)
- Search songs via Backend API `/api/songs/search`
- Play/Pause, Next/Previous, Shuffle, Repeat, Volume control
- Like songs and view Favourites
- Create Playlist, Add songs to Playlist (Backend API)
- Download songs via Backend API `/api/songs/:id/download`
- User Registration and Login with JWT Authentication
- Admin Panel to Add, Update, Delete songs (Admin role only)
- Recent searches, Comments, Up Next queue with drag reorder
- Fully responsive for mobile and desktop

## Tech Stack
- React 19 (Vite)
- Tailwind CSS 4
- Fetch API for Backend communication

## Project Structure
- src/App.jsx - Main app with all pages logic
- src/components/ - Header, Player, Playlist, SongCard
- src/pages/ - Login.jsx, Register.jsx, AdminPanel.jsx
- src/services/api.js - All backend API calls (Auth, Songs, Playlists)

## API Integration
This frontend connects to Backend running on http://localhost:5000/api
- GET /api/songs - Get all songs
- GET /api/songs/search?q= - Search songs
- POST /api/auth/register - User registration
- POST /api/auth/login - User login
- POST /api/songs - Add song (Admin)
- PUT /api/songs/:id - Update song (Admin)
- DELETE /api/songs/:id - Delete song (Admin)
- POST /api/playlists - Create playlist
- GET /api/songs/:id/download - Download song

## How to Run Locally
1. Clone frontend repo: git clone https://github.com/your-username/starmusic-frontend.git
2. Install dependencies: npm install
3. Start Backend first (see backend repo)
4. Run frontend: npm run dev
5. Open http://localhost:5173

## Note
Make sure backend is running on port 5000 before starting frontend, otherwise songs will not load.

## Author
Your Name