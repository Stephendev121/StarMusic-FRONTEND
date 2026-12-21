# StarMusic Frontend 🎶

StarMusic is a full-stack music streaming web application where users can search any song, play music, create playlists, like favourites, download songs, and share songs. Songs, search, playlists, authentication and downloading are managed through backend API services.

## Live Demo
- Frontend: https://starmusic-frontend.netlify.app/
- Backend API: https://starmusic-backend-3vjx.onrender.com
- Backend Health: https://starmusic-backend-3vjx.onrender.com/health

## Features
- Home page automatically loads Recent Hits from backend (wait for a minute, while it has to fetch the songs from backend)
- Search any song/artist using Search button or pressing Enter
- Recent searches history
- Music player with play/pause, next/previous, seek bar, volume, shuffle and repeat
- Up Next queue with reorder option
- Like songs and view Favourites
- User registration and login with JWT authentication
- Login persists on refresh using backend `/auth/me` API
- Create, view and delete playlists through backend API
- Add/remove songs from playlists through backend API
- Download songs through backend API
- Share songs via WhatsApp, Facebook, X, Telegram, Instagram and copy link
- Admin panel for admin users to add, update and delete songs
- Fully responsive mobile, tablet and desktop design

## Tech Stack
- React.js
- Vite
- Tailwind CSS
- JavaScript
- HTML5 Audio API

## Project Structure
src/
  components/   SongCard, Player, Playlist
  pages/        Login, Register, AdminPanel
  services/     api.js - all backend API calls
  App.jsx
  main.jsx
  index.css

## Backend API Integration
All data is managed through backend services, frontend does not use static songs.
- Auth API: register, login, get current user
- Songs API: recent hits, search any song, admin add/update/delete, download
- Playlist API: get, create, add song, remove song, delete playlist

## Environment Variable
Create `.env` file in frontend root:
VITE_API_URL=http://localhost:5000/api

For production on Netlify:
VITE_API_URL=https://starmusic-backend-3vjx.onrender.com/api

## Run Locally
git clone <frontend-repo-url>
cd <frontend-folder>
npm install
npm run dev

Open http://localhost:5173

## Build
npm run build

## Deployment
- Frontend deployed on Netlify
- Backend deployed on Render
- Database MongoDB Atlas

## Author
Stephen K
(Star Music)
