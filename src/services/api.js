const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const getToken = () => localStorage.getItem("token");

const apiRequest = async (endpoint, options = {}) => {
  const res = await fetch(`${API_URL}${endpoint}`, options);
  let data;
  try { data = await res.json(); } catch { throw new Error("Invalid response from server"); }
  if (!res.ok) throw new Error(data.message || "API request failed");
  return data;
};

const normalizeSong = (s) => ({
  ...s,
  trackId: s.trackId || s._id,
  trackName: s.trackName || s.title || s.name || 'Unknown Song',
  artistName: s.artistName || s.artist || 'Unknown Artist',
  previewUrl: s.previewUrl || s.audioUrl || s.url || '',
  artworkUrl100: s.artworkUrl100 || s.artworkUrl || s.imageUrl || s.image || '',
  artworkUrl: s.artworkUrl || s.artworkUrl100 || s.imageUrl || ''
});
const normalizeSongs = (data) => Array.isArray(data) ? data.map(normalizeSong).filter(s => s.previewUrl) : [];

const normalizeAuthResponse = (data) => {
  if (!data.token) return data;
  const user = data.user || { _id: data._id || data.id, name: data.name, email: data.email, role: data.role };
  if (!user.name || !user.email) throw new Error("User details missing in server response");
  return { token: data.token, user: { _id: user._id || user.id, name: user.name, email: user.email, role: user.role } };
};

export const authAPI = {
  register: async (name, email, password) => normalizeAuthResponse(await apiRequest("/auth/register", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password })
  })),
  login: async (email, password) => normalizeAuthResponse(await apiRequest("/auth/login", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  })),
  getMe: async () => apiRequest("/auth/me", { headers: { Authorization: `Bearer ${getToken()}` } })
};

export const songAPI = {
  // Home = Recent Hits automatically via YOUR backend
  getAll: async () => normalizeSongs(await apiRequest(`/songs/search?query=${encodeURIComponent('recent tamil hits')}`)),
  // Search ANY song via YOUR backend
  search: async (query) => normalizeSongs(await apiRequest(`/songs/search?query=${encodeURIComponent(query)}`)),
  create: async (songData) => apiRequest("/songs", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify(songData)
  }),
  update: async (id, songData) => apiRequest(`/songs/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify(songData)
  }),
  delete: async (id) => apiRequest(`/songs/${id}`, {
    method: "DELETE", headers: { Authorization: `Bearer ${getToken()}` }
  }),
  download: async (id, fileName = "song.mp3") => {
    const res = await fetch(`${API_URL}/songs/${id}/download`, { headers: { Authorization: `Bearer ${getToken()}` } });
    if (!res.ok) throw new Error("Download failed");
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = fileName;
    document.body.appendChild(a); a.click(); a.remove();
    window.URL.revokeObjectURL(url);
  }
};

export const playlistAPI = {
  getMyPlaylists: async () => apiRequest("/playlists", { headers: { Authorization: `Bearer ${getToken()}` } }),
  create: async (name) => apiRequest("/playlists", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify({ name })
  }),
  addSong: async (playlistId, songId) => apiRequest(`/playlists/${playlistId}/add`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify({ songId })
  }),
  delete: async (playlistId) => apiRequest(`/playlists/${playlistId}`, {
    method: "DELETE", headers: { Authorization: `Bearer ${getToken()}` }
  }),
  removeSong: async (playlistId, songId) => apiRequest(`/playlists/${playlistId}/remove`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify({ songId })
  })
};
