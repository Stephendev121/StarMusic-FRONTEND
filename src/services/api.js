const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const getToken = () => localStorage.getItem("token");

// Common API request handler
const apiRequest = async (endpoint, options = {}) => {
  const res = await fetch(`${API_URL}${endpoint}`, options);

  let data;

  try {
    data = await res.json();
  } catch {
    throw new Error("Invalid response from server");
  }

  if (!res.ok) {
    throw new Error(data.message || "API request failed");
  }

  return data;
};

// Normalize authentication response
const normalizeAuthResponse = (data) => {
  if (!data.token) {
    return data;
  }

  const user = data.user || {
    _id: data._id || data.id,
    name: data.name,
    email: data.email,
    role: data.role
  };

  if (!user.name || !user.email) {
    throw new Error("User details missing in server response");
  }

  return {
    token: data.token,
    user: {
      _id: user._id || user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  };
};

// Authentication API
export const authAPI = {
  register: async (name, email, password) => {
    const data = await apiRequest("/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ name, email, password })
    });

    return normalizeAuthResponse(data);
  },

  login: async (email, password) => {
    const data = await apiRequest("/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, password })
    });

    return normalizeAuthResponse(data);
  },

  // NEW: Restore login on refresh - calls GET /api/auth/me
  getMe: async () => {
    return apiRequest("/auth/me", {
      headers: {
        Authorization: `Bearer ${getToken()}`
      }
    });
  }
};

// Songs API
export const songAPI = {
  getAll: async () => {
    return apiRequest("/songs");
  },

  search: async (query) => {
    return apiRequest(
      `/songs/search?q=${encodeURIComponent(query)}`
    );
  },

  create: async (songData) => {
    return apiRequest("/songs", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify(songData)
    });
  },

  update: async (id, songData) => {
    return apiRequest(`/songs/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify(songData)
    });
  },

  delete: async (id) => {
    return apiRequest(`/songs/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${getToken()}`
      }
    });
  },

  download: async (id, fileName = "song.mp3") => {
    // Fetch with token so protected download works, then trigger real browser download
    const res = await fetch(`${API_URL}/songs/${id}/download`, {
      headers: {
        Authorization: `Bearer ${getToken()}`
      }
    });
    if (!res.ok) throw new Error("Download failed");
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  }
};

// Playlist API
export const playlistAPI = {
  getMyPlaylists: async () => {
    return apiRequest("/playlists", {
      headers: {
        Authorization: `Bearer ${getToken()}`
      }
    });
  },

  create: async (name) => {
    return apiRequest("/playlists", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify({ name })
    });
  },

  addSong: async (playlistId, songId) => {
    return apiRequest(`/playlists/${playlistId}/add`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify({ songId })
    });
  },

  // NEW: Delete playlist
  delete: async (playlistId) => {
    return apiRequest(`/playlists/${playlistId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${getToken()}`
      }
    });
  },

  // NEW: Remove song from playlist
  removeSong: async (playlistId, songId) => {
    return apiRequest(`/playlists/${playlistId}/remove`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify({ songId })
    });
  }
};