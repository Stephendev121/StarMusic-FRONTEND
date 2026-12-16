import { useState } from 'react';
import { songAPI } from '../services/api';

export default function AdminPanel({ songs, onSongAdded, onSongUpdated, onSongDeleted, showToast }) {
  const [form, setForm] = useState({ trackName: '', artistName: '', album: '', genre: '', duration: '', previewUrl: '', artworkUrl: '' });
  const [editingId, setEditingId] = useState(null);

  const resetForm = () => setForm({ trackName: '', artistName: '', album: '', genre: '', duration: '', previewUrl: '', artworkUrl: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, duration: form.duration ? Number(form.duration) : 0 };
      if (editingId) {
        const updated = await songAPI.update(editingId, payload);
        onSongUpdated(editingId, updated);
        showToast('Song Updated');
        setEditingId(null);
      } else {
        const data = await songAPI.create(payload);
        if (data._id) { onSongAdded(data); showToast('Song Added'); }
        else showToast(data.message || 'Failed');
      }
      resetForm();
    } catch (err) {
      showToast(err.message || 'Failed - are you logged in as admin?');
    }
  };

  const handleEdit = (song) => {
    if (!song._id) { showToast('Only backend songs can be edited'); return; }
    setEditingId(song._id);
    setForm({
      trackName: song.trackName || '',
      artistName: song.artistName || '',
      album: song.album || '',
      genre: song.genre || '',
      duration: song.duration || '',
      previewUrl: song.previewUrl || '',
      artworkUrl: song.artworkUrl || ''
    });
  };

  const handleDelete = async (song) => {
    if (!song._id) { showToast('Only backend songs can be deleted'); return; }
    if (!window.confirm(`Delete "${song.trackName}"?`)) return;
    try {
      await songAPI.delete(song._id);
      onSongDeleted(song._id);
      showToast('Song Deleted');
    } catch (err) {
      showToast(err.message || 'Delete failed');
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-5">Admin Panel - Manage Songs</h2>
      <form onSubmit={handleSubmit} className="bg-[#1A1A1A] p-5 rounded-2xl space-y-3 mb-6">
        <input value={form.trackName} onChange={e => setForm({ ...form, trackName: e.target.value })} placeholder="Song Name *" required className="w-full bg-gray-800 rounded-xl px-4 py-3 text-sm outline-none" />
        <input value={form.artistName} onChange={e => setForm({ ...form, artistName: e.target.value })} placeholder="Artist Name *" required className="w-full bg-gray-800 rounded-xl px-4 py-3 text-sm outline-none" />
        <input value={form.album} onChange={e => setForm({ ...form, album: e.target.value })} placeholder="Album" className="w-full bg-gray-800 rounded-xl px-4 py-3 text-sm outline-none" />
        <input value={form.genre} onChange={e => setForm({ ...form, genre: e.target.value })} placeholder="Genre (Pop / Bollywood / Tamil)" className="w-full bg-gray-800 rounded-xl px-4 py-3 text-sm outline-none" />
        <input value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} placeholder="Duration (seconds)" type="number" className="w-full bg-gray-800 rounded-xl px-4 py-3 text-sm outline-none" />
        <input value={form.previewUrl} onChange={e => setForm({ ...form, previewUrl: e.target.value })} placeholder="Preview URL (mp3 link) *" required className="w-full bg-gray-800 rounded-xl px-4 py-3 text-sm outline-none" />
        <input value={form.artworkUrl} onChange={e => setForm({ ...form, artworkUrl: e.target.value })} placeholder="Artwork URL (image link)" className="w-full bg-gray-800 rounded-xl px-4 py-3 text-sm outline-none" />
        <button className="bg-green-500 text-black font-bold px-6 py-3 rounded-full text-sm">{editingId ? 'Update Song' : 'Add Song'}</button>
        {editingId && <button type="button" onClick={() => { setEditingId(null); resetForm(); }} className="ml-2 text-gray-400 text-sm">Cancel</button>}
      </form>

      <div className="space-y-2">
        {songs.map(song => (
          <div key={song._id || song.trackId} className="bg-gray-800 rounded-xl p-3 flex items-center justify-between">
            <div><p className="font-medium text-sm">{song.trackName}</p><p className="text-gray-400 text-xs">{song.artistName} {song.genre ? `• ${song.genre}` : ''}</p></div>
            <div className="flex gap-2">
              <button onClick={() => handleEdit(song)} className="bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-bold">Edit</button>
              <button onClick={() => handleDelete(song)} className="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}