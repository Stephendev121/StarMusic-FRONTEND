import { useState, useEffect, useRef } from 'react';
import SongCard from './components/SongCard';
import Player from './components/Player';
import Playlist from './components/Playlist';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminPanel from './pages/AdminPanel';
import { songAPI, playlistAPI, authAPI } from './services/api';

export default function App() {
  const [query, setQuery] = useState('');
  const [songs, setSongs] = useState([]);
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);
  const [likes, setLikes] = useState({});
  const [favourites, setFavourites] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState([]);
  const [activeTab, setActiveTab] = useState('home');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [toast, setToast] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [activePlaylistId, setActivePlaylistId] = useState(null);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [showCreateInput, setShowCreateInput] = useState(false);
  const [pendingSong, setPendingSong] = useState(null);
  const [user, setUser] = useState(() => {
    try { const s = localStorage.getItem('user'); return s ? JSON.parse(s) : null; } catch { return null; }
  });
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const audioRef = useRef(new Audio());
  const profileMenuRef = useRef(null);

  useEffect(() => {
    const wake = () => fetch('https://starmusic-backend-3vjx.onrender.com/health').catch(() => {});
    wake();
    const id = setInterval(wake, 10 * 60 * 1000);
    audioRef.current.preload = 'auto';
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token && !user) {
      authAPI.getMe().then((me) => { setUser(me); localStorage.setItem('user', JSON.stringify(me)); loadPlaylistsFromBackend(); })
        .catch(() => { localStorage.removeItem('token'); localStorage.removeItem('user'); });
    }
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('recentSearches');
    if (saved) setRecentSearches(JSON.parse(saved));
    loadSongs();
    if (user) loadPlaylistsFromBackend();
  }, []);

  const fetchLiveSongs = async (searchQuery) => {
    const res = await fetch(`https://saavn.dev/api/search/songs?query=${encodeURIComponent(searchQuery)}&limit=20`);
    const data = await res.json();
    return (data.data?.results || []).map(song => {
      const img = Array.isArray(song.image) ? song.image[song.image.length - 1]?.url : song.image;
      const audio = song.downloadUrl?.find(q => q.quality === '96kbps')?.url || song.downloadUrl?.find(q => q.quality === '160kbps')?.url || song.downloadUrl?.[song.downloadUrl.length - 1]?.url;
      return {
        trackName: song.name,
        artistName: song.artists?.primary?.map(a => a.name).join(', ') || 'Unknown Artist',
        previewUrl: audio,
        artworkUrl100: img,
        artworkUrl: img,
        trackId: song.id
      };
    }).filter(s => s.previewUrl);
  };

  const loadSongs = async () => {
    try {
      const data = await songAPI.getAll();
      if (Array.isArray(data) && data.length > 0) setSongs(data);
      else setSongs(await fetchLiveSongs('trending'));
    } catch (e) {
      try { setSongs(await fetchLiveSongs('trending')); } catch { showToast('Backend not connected'); }
    }
  };

  const loadPlaylistsFromBackend = async () => {
    try {
      const data = await playlistAPI.getMyPlaylists();
      if (Array.isArray(data) && data.length > 0) { setPlaylists(data); setActivePlaylistId(data[0]._id || data[0].id); }
    } catch (e) {}
  };

  useEffect(() => { localStorage.setItem('recentSearches', JSON.stringify(recentSearches)); }, [recentSearches]);

  const searchSongs = async (searchTerm = query) => {
    if (!searchTerm.trim()) return;
    setIsSearching(true); setActiveTab('home');
    if (searchTerm !== 'hits') saveRecentSearch(searchTerm);
    try {
      const data = await songAPI.search(searchTerm);
      if (Array.isArray(data) && data.length > 0) setSongs(data);
      else setSongs(await fetchLiveSongs(searchTerm));
    } catch (error) {
      try { setSongs(await fetchLiveSongs(searchTerm)); } catch { showToast('Search failed'); }
    }
  };

  const saveRecentSearch = (term) => {
    const t = term.trim(); if (!t) return;
    setRecentSearches([t, ...recentSearches.filter(i => i.toLowerCase() !== t.toLowerCase())].slice(0, 5));
  };
  const deleteRecentSearch = (term) => setRecentSearches(recentSearches.filter(i => i !== term));
  const clearAllRecentSearches = () => { setRecentSearches([]); showToast('Recent searches cleared'); };

  const handleAuthSuccess = (userData) => {
    const token = userData?.token;
    const realUser = userData?.user || userData;
    if (!realUser || typeof realUser !== 'object') { showToast('Login failed. Please try again.'); return; }
    setUser(realUser);
    if (token) localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(realUser));
    setShowAuthModal(false);
    showToast(`Welcome, ${realUser.name || 'User'}`);
    loadPlaylistsFromBackend();
  };
  const handleSignOut = () => { setUser(null); localStorage.removeItem('token'); localStorage.removeItem('user'); setShowProfileMenu(false); showToast('Signed out successfully'); };
  const clearAllFavourites = () => { setFavourites([]); setLikes({}); setShowProfileMenu(false); showToast('All favourites cleared'); };
  const goHome = () => { setQuery(''); setIsSearching(false); setActiveTab('home'); loadSongs(); };
  const handleKeywordClick = (keyword) => { setQuery(keyword); searchSongs(keyword); };
  const handleSearch = () => searchSongs();

  const playSong = (song) => {
    const audio = audioRef.current;
    const songId = song.trackId || song._id;
    const currentId = currentSong?.trackId || currentSong?._id;
    if (currentSong && currentId === songId) {
      if (isPlaying) { audio.pause(); setIsPlaying(false); } else { audio.play().catch(() => {}); setIsPlaying(true); }
      return;
    }
    setCurrentSong(song);
    audio.src = song.previewUrl || song.audioUrl;
    audio.volume = volume;
    audio.preload = 'auto';
    audio.load();
    audio.play().catch(() => showToast('Tap play again'));
    setIsPlaying(true); setCurrentTime(0);
    const idx = songs.findIndex(s => (s.trackId || s._id) === songId);
    const next = songs[(idx + 1) % songs.length];
    if (next?.previewUrl) { const pre = new Audio(); pre.preload = 'auto'; pre.src = next.previewUrl; }
  };

  const playNext = () => { if (!songs.length) return; const i = songs.findIndex(s => (s.trackId || s._id) === (currentSong?.trackId || currentSong?._id)); playSong(songs[(i + 1) % songs.length]); };
  const playPrevious = () => { if (!songs.length) return; const i = songs.findIndex(s => (s.trackId || s._id) === (currentSong?.trackId || currentSong?._id)); playSong(songs[(i - 1 + songs.length) % songs.length]); };
  const handleShuffleToggle = () => { const n = !isShuffle; setIsShuffle(n); if (n && songs.length > 1) { const sh = [...songs]; for (let i = sh.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [sh[i], sh[j]] = [sh[j], sh[i]]; } setSongs(sh); showToast('Shuffle ON'); } else showToast('Shuffle OFF'); };

  useEffect(() => {
    const audio = audioRef.current;
    const onTime = () => setCurrentTime(audio.currentTime);
    const onMeta = () => setDuration(audio.duration || 0);
    const onEnded = () => { if (isRepeat) { audio.currentTime = 0; audio.play(); } else playNext(); };
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('ended', onEnded);
    return () => { audio.removeEventListener('timeupdate', onTime); audio.removeEventListener('loadedmetadata', onMeta); audio.removeEventListener('ended', onEnded); };
  }, [isRepeat, songs, currentSong]);

  useEffect(() => { audioRef.current.volume = volume; }, [volume]);
  const togglePlay = () => { if (!currentSong) return; const a = audioRef.current; if (isPlaying) { a.pause(); setIsPlaying(false); } else { a.play().catch(() => {}); setIsPlaying(true); } };
  const currentIndex = songs.findIndex(s => (s.trackId || s._id) === (currentSong?.trackId || currentSong?._id));
  const nextSong = songs.length && currentSong ? songs[(currentIndex + 1) % songs.length] : null;
  const upNextSongs = currentIndex >= 0 ? songs.slice(currentIndex + 1, currentIndex + 6) : songs.slice(0, 5);
  const moveSong = (from, to) => { if (to < 0 || to >= songs.length) return; const n = [...songs]; const [m] = n.splice(from, 1); n.splice(to, 0, m); setSongs(n); };
  const seekTo = (time) => { audioRef.current.currentTime = time; setCurrentTime(time); };
  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };
  const openAddToPlaylist = (song) => { if (!user) { setShowAuthModal(true); showToast('Login to add to playlist'); return; } setPendingSong(song); };

  const addToSelectedPlaylist = async (playlistId) => {
    if (!pendingSong) return;
    try {
      const updated = await playlistAPI.addSong(playlistId, pendingSong._id || pendingSong.trackId);
      if (updated?._id) setPlaylists(prev => prev.map(p => (p._id || p.id) === playlistId ? updated : p));
      else setPlaylists(prev => prev.map(p => (p.id === playlistId || p._id === playlistId) ? { ...p, songs: [...p.songs, pendingSong] } : p));
    } catch { showToast('Failed to add to playlist'); }
    setPendingSong(null); showToast('Added to Playlist');
  };

  const createPlaylist = async () => {
    if (!newPlaylistName.trim()) return;
    if (!user) { showToast('Login to create playlist'); return; }
    try {
      const data = await playlistAPI.create(newPlaylistName.trim());
      if (data._id) {
        if (pendingSong?._id) {
          try { const updated = await playlistAPI.addSong(data._id, pendingSong._id); setPlaylists([...playlists, updated]); }
          catch { setPlaylists([...playlists, { ...data, songs: [pendingSong] }]); }
        } else setPlaylists([...playlists, { ...data, songs: [] }]);
        setActivePlaylistId(data._id);
      }
    } catch { showToast('Failed to create playlist'); }
    setNewPlaylistName(''); setShowCreateInput(false); setPendingSong(null); showToast('Playlist Created');
  };

  const removeFromPlaylist = async (songId) => {
    const pid = activePlaylistId; if (!pid) return;
    try {
      const updated = await playlistAPI.removeSong(pid, songId);
      if (updated?._id) setPlaylists(prev => prev.map(p => (p._id || p.id) === pid ? updated : p));
      else setPlaylists(prev => prev.map(p => (p.id === pid || p._id === pid) ? { ...p, songs: p.songs.filter(s => s.trackId !== songId && s._id !== songId) } : p));
      showToast('Removed from playlist');
    } catch { showToast('Failed to remove song'); }
  };

  const deletePlaylist = async (playlistId) => {
    if (playlists.length === 1) { showToast('Cannot delete last playlist'); return; }
    try {
      await playlistAPI.delete(playlistId);
      const updated = playlists.filter(p => p.id !== playlistId && p._id !== playlistId);
      setPlaylists(updated);
      if (activePlaylistId === playlistId) setActivePlaylistId(updated[0]?.id || updated[0]?._id);
      showToast('Playlist Deleted');
    } catch { showToast('Failed to delete playlist'); }
  };

  const likeSong = (song) => { const id = song.trackId || song._id; if (likes[id] === 1) { setLikes(p => ({ ...p, [id]: 0 })); setFavourites(p => p.filter(i => (i.trackId || i._id) !== id)); showToast('Removed from Favourites'); } else { setLikes(p => ({ ...p, [id]: 1 })); setFavourites(p => [song, ...p]); showToast('Added to Favourites'); } };
  const addComment = () => { if (!commentText.trim()) return; setComments([commentText, ...comments]); setCommentText(''); };

  const handleDownload = async (song) => {
    try {
      if (song?._id) await songAPI.download(song._id, `${song.trackName || 'song'}.mp3`);
      else if (song?.previewUrl) { const a = document.createElement('a'); a.href = song.previewUrl; a.download = `${song.trackName}.mp3`; a.target = '_blank'; a.click(); }
      showToast('Download Started');
    } catch { showToast('Download failed'); }
  };

  const activePlaylist = playlists.find(p => p.id === activePlaylistId || p._id === activePlaylistId) || playlists[0];
  const totalPlaylistSongs = playlists.reduce((t, p) => t + (p.songs?.length || 0), 0);

  return (
    <div className="min-h-screen bg-[#0F0F0F] text-white pb-32 md:pb-40 overflow-x-hidden">
      {toast && <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-green-500 text-black font-bold px-6 py-3 rounded-full shadow-2xl text-sm">{toast}</div>}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setShowAuthModal(false)}>
          <div onClick={(e) => e.stopPropagation()}>
            {authMode === 'login' ? <Login onLoginSuccess={handleAuthSuccess} onSwitchToRegister={() => setAuthMode('register')} /> : <Register onRegisterSuccess={handleAuthSuccess} onSwitchToLogin={() => setAuthMode('login')} />}
          </div>
        </div>
      )}
      {pendingSong && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setPendingSong(null)}>
          <div className="bg-[#1A1A1A] rounded-2xl p-5 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-bold mb-1">Add to Playlist</h3>
            <p className="text-gray-400 text-sm mb-4 truncate">{pendingSong.trackName} - {pendingSong.artistName}</p>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {playlists.map((playlist) => (
                <button key={playlist.id || playlist._id} onClick={() => addToSelectedPlaylist(playlist.id || playlist._id)} className="w-full text-left bg-gray-800 hover:bg-gray-700 rounded-xl px-4 py-3 flex justify-between items-center transition">
                  <span className="font-medium text-sm">{playlist.name}</span><span className="text-gray-400 text-xs">{playlist.songs?.length || 0} songs</span>
                </button>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-gray-800">
              <div className="flex gap-2">
                <input value={newPlaylistName} onChange={(e) => setNewPlaylistName(e.target.value)} placeholder="New playlist name..." className="flex-1 bg-gray-800 rounded-full px-4 py-2 text-sm outline-none" />
                <button onClick={createPlaylist} className="bg-green-500 text-black font-bold px-4 rounded-full text-sm">Create</button>
              </div>
            </div>
            <button onClick={() => setPendingSong(null)} className="w-full mt-3 text-gray-400 text-sm py-2 hover:text-white">Cancel</button>
          </div>
        </div>
      )}
      <div className="sticky top-0 z-10 bg-[#0F0F0F]/90 backdrop-blur-md p-4 border-b border-gray-800">
        <div className="flex items-center justify-between max-w-6xl mx-auto">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight"><span className="bg-gradient-to-r from-green-400 via-emerald-300 to-teal-400 bg-clip-text text-transparent">StarMusic</span><span className="ml-2 text-xl">🎶</span></h1>
          <p className="mx-auto text-center text-sm md:text-base font-medium tracking-[0.18em] text-gray-300 uppercase hidden md:block">Music of Your Choice</p>
          <div className="flex gap-2 flex-wrap justify-end items-center">
            <button onClick={goHome} className={`px-5 py-2 rounded-full text-sm font-bold transition ${activeTab === 'home' && !isSearching ? 'bg-white text-black' : 'bg-green-500 text-black hover:bg-green-400'}`}>Home</button>
            <button onClick={() => setActiveTab('favourites')} className={`px-4 py-2 rounded-full text-sm font-medium transition ${activeTab === 'favourites' ? 'bg-pink-500 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}>Favourites ({favourites.length})</button>
            <button onClick={() => setActiveTab('playlist')} className={`px-4 py-2 rounded-full text-sm font-medium transition ${activeTab === 'playlist' ? 'bg-white text-black' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}>Playlist ({totalPlaylistSongs})</button>
            {user?.role === 'admin' && (<button onClick={() => setActiveTab(activeTab === 'admin' ? 'home' : 'admin')} className={`px-4 py-2 rounded-full text-sm font-bold transition ${activeTab === 'admin' ? 'bg-yellow-500 text-black' : 'bg-yellow-600 text-white hover:bg-yellow-500'}`}>{activeTab === 'admin' ? 'Close Admin' : 'Admin'}</button>)}
            <div className="relative" ref={profileMenuRef}>
              <button type="button" onClick={() => setShowProfileMenu(prev => !prev)} className="w-10 h-10 rounded-full bg-gray-800 hover:bg-gray-700 flex items-center justify-center transition overflow-hidden">
                {showProfileMenu ? <span className="text-white text-xl">✕</span> : user ? <span className="w-full h-full bg-green-500 text-black font-bold flex items-center justify-center text-sm">{user.name?.charAt(0).toUpperCase()}</span> : <span className="text-gray-300">👤</span>}
              </button>
              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-[#1A1A1A] border border-gray-800 rounded-2xl shadow-2xl overflow-hidden z-50">
                  {user ? (
                    <>
                      <div className="p-4 border-b border-gray-800"><p className="font-bold text-sm truncate">{user.name}</p><p className="text-gray-400 text-xs truncate">{user.email}</p><p className="text-green-400 text-xs mt-1 capitalize">Role: {user.role}</p></div>
                      <div className="p-2">
                        <button onClick={() => { setActiveTab('favourites'); setShowProfileMenu(false); }} className="w-full text-left px-3 py-2 rounded-xl text-sm hover:bg-gray-800 transition">My Favourites ({favourites.length})</button>
                        <button onClick={() => { setActiveTab('playlist'); setShowProfileMenu(false); }} className="w-full text-left px-3 py-2 rounded-xl text-sm hover:bg-gray-800 transition">My Playlists ({playlists.length})</button>
                      </div>
                      <div className="p-2 border-t border-gray-800">
                        <button onClick={clearAllRecentSearches} className="w-full text-left px-3 py-2 rounded-xl text-sm hover:bg-gray-800 transition">Clear Recent Searches</button>
                        <button onClick={clearAllFavourites} className="w-full text-left px-3 py-2 rounded-xl text-sm hover:bg-gray-800 transition">Clear All Favourites</button>
                        <button onClick={handleSignOut} className="w-full text-left px-3 py-2 rounded-xl text-sm text-red-400 hover:bg-gray-800 transition">Sign Out</button>
                      </div>
                    </>
                  ) : (
                    <div className="p-2">
                      <button onClick={() => { setShowAuthModal(true); setAuthMode('login'); setShowProfileMenu(false); }} className="w-full bg-green-500 hover:bg-green-400 text-black font-bold px-4 py-2.5 rounded-full text-sm transition mb-2">Login / Register</button>
                      <button onClick={clearAllRecentSearches} className="w-full text-left px-3 py-2 rounded-xl text-sm hover:bg-gray-800 transition">Clear Recent Searches</button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-4">
          <div className="flex gap-2">
            <input value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSearch()} placeholder="Search songs, artists..." className="flex-1 bg-gray-800 rounded-full px-5 py-3 text-sm outline-none placeholder-gray-500 focus:bg-gray-700 transition" />
            <button onClick={handleSearch} className="bg-green-500 hover:bg-green-400 text-black font-bold px-6 rounded-full text-sm transition">Search</button>
          </div>
          {recentSearches.length > 0 && (
            <div className="mt-3">
              <div className="flex items-center justify-between mb-2"><span className="text-xs text-gray-500 font-medium">Recent Searches</span><button onClick={clearAllRecentSearches} className="text-xs text-gray-500 hover:text-red-400 transition">Clear All</button></div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {recentSearches.map((keyword) => (
                  <div key={keyword} className={`flex items-center gap-1.5 pl-3.5 pr-1.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${query === keyword ? 'bg-green-500 text-black' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}>
                    <button onClick={() => handleKeywordClick(keyword)}>{keyword}</button>
                    <button onClick={() => deleteRecentSearch(keyword)} className="w-5 h-5 flex items-center justify-center rounded-full bg-gray-700 hover:bg-red-500 hover:text-white text-gray-400 transition text-[10px]">✕</button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="max-w-6xl mx-auto p-4">
        {activeTab === 'home' ? (
          <>
            <h2 className="text-lg font-bold mb-4">{isSearching ? `Results for "${query}"` : 'Recent Hits'}</h2>
            {songs.length === 0 ? <p className="text-gray-400 text-sm">No songs found. Try searching for something.</p> : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
                {songs.map((song) => <SongCard key={song._id || song.trackId} song={song} onPlay={playSong} onAdd={openAddToPlaylist} onLike={likeSong} likes={likes} currentSong={currentSong} isPlaying={isPlaying} onDownload={handleDownload} />)}
              </div>
            )}
          </>
        ) : activeTab === 'favourites' ? (
          <>
            <h2 className="text-lg font-bold mb-4">Favourites ({favourites.length})</h2>
            {favourites.length === 0 ? <div className="text-center py-20"><p className="text-gray-400 text-lg font-medium">No favourite songs yet</p><p className="text-gray-500 text-sm mt-2">Like a song from the Home page and it will appear here.</p></div> : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
                {favourites.map((song) => <SongCard key={song._id || song.trackId} song={song} onPlay={playSong} onAdd={openAddToPlaylist} onLike={likeSong} likes={likes} currentSong={currentSong} isPlaying={isPlaying} onDownload={handleDownload} />)}
              </div>
            )}
          </>
        ) : activeTab === 'admin' ? (
          <AdminPanel songs={songs} onSongAdded={(song) => setSongs([song, ...songs])} onSongUpdated={(id, updated) => setSongs(songs.map(s => (s._id || s.trackId) === id ? { ...s, ...updated } : s))} onSongDeleted={(id) => setSongs(songs.filter(s => (s._id || s.trackId) !== id))} showToast={showToast} />
        ) : (
          <Playlist playlists={playlists} activePlaylistId={activePlaylistId} setActivePlaylistId={setActivePlaylistId} activePlaylist={activePlaylist} onPlay={playSong} onRemove={removeFromPlaylist} onDelete={deletePlaylist} showCreateInput={showCreateInput} setShowCreateInput={setShowCreateInput} newPlaylistName={newPlaylistName} setNewPlaylistName={setNewPlaylistName} onCreate={createPlaylist} />
        )}
      </div>
      <Player currentSong={currentSong} isPlaying={isPlaying} togglePlay={togglePlay} onNext={playNext} onPrevious={playPrevious} nextSong={nextSong} upNextSongs={upNextSongs} songs={songs} currentIndex={currentIndex} onMoveSong={moveSong} onPlaySong={playSong} volume={volume} setVolume={setVolume} isShuffle={isShuffle} setIsShuffle={handleShuffleToggle} isRepeat={isRepeat} setIsRepeat={setIsRepeat} commentText={commentText} setCommentText={setCommentText} comments={comments} addComment={addComment} currentTime={currentTime} duration={duration} onSeek={seekTo} />
    </div>
  );
}
