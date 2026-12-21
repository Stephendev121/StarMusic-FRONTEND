export default function SongCard({ song, onPlay, onAdd, onLike, likes = {}, currentSong, isPlaying, onDownload }) {
  const songId = song.trackId || song._id || song.id;
  const currentId = currentSong?.trackId || currentSong?._id || currentSong?.id;
  const isCurrent = currentSong && currentId === songId;

  const trackName = song.trackName || song.title || song.name || 'Unknown Song';
  const artistName = song.artistName || song.artist || 'Unknown Artist';
  const previewUrl = song.previewUrl || song.audioUrl || song.url || '';

  const artworkRaw = song.artworkUrl100 || song.artworkUrl || song.artwork || song.imageUrl || song.coverImage || song.image || '';
  const artwork = artworkRaw
    ? artworkRaw.replace('100x100', '300x300')
    : 'https://via.placeholder.com/300x300/1A1A1A/FFFFFF?text=StarMusic';

  const handleDownload = async (e) => {
    e.stopPropagation();
    if (!previewUrl) {
      if (onDownload) onDownload(song);
      return;
    }
    try {
      const response = await fetch(previewUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${trackName} - ${artistName}.mp3`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      window.open(previewUrl, '_blank');
    }
  };

  return (
    <div className="bg-[#1A1A1A] rounded-2xl p-2.5 sm:p-3 hover:bg-[#232323] active:scale-[0.98] transition group cursor-pointer min-w-0" onClick={() => onPlay(song)}>
      <div className="relative">
        <img src={artwork} loading="lazy" className="w-full aspect-square object-cover rounded-xl" alt={trackName} />
        
        {isCurrent && (
          <div className="absolute inset-0 bg-black/60 rounded-xl flex items-center justify-center">
            {isPlaying ? (
              <div className="flex gap-1 items-end h-6">
                <span className="w-1 bg-green-500 animate-pulse h-6"></span>
                <span className="w-1 bg-green-500 animate-pulse h-4"></span>
                <span className="w-1 bg-green-500 animate-pulse h-5"></span>
              </div>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-10 h-10 text-white">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </div>
        )}

        {!isCurrent && (
          <button className="absolute bottom-2 right-2 w-10 h-10 sm:w-11 sm:h-11 bg-green-500 rounded-full flex items-center justify-center text-black shadow-xl opacity-100 md:opacity-0 md:group-hover:opacity-100 transition">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 ml-0.5"><path d="M8 5v14l11-7z" /></svg>
          </button>
        )}
      </div>
      <p className={`font-semibold mt-2.5 sm:mt-3 truncate text-[13px] sm:text-sm ${isCurrent ? 'text-green-500' : 'text-white'}`}>{trackName}</p>
      <p className="text-gray-400 text-xs truncate">{artistName}</p>
      <div className="flex items-center justify-between mt-2.5 sm:mt-3" onClick={(e) => e.stopPropagation()}>
        <button onClick={() => onLike(song)} className="flex items-center gap-1 text-gray-400 hover:text-pink-500 active:text-pink-500 text-xs min-w-9 h-9 justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" fill={likes[songId] ? 'currentColor' : 'none'} viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={`w-5 h-5 ${likes[songId] ? 'text-pink-500' : ''}`}><path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" /></svg>
          {likes[songId] || 0}
        </button>
        <div className="flex gap-1.5">
          <button onClick={() => onAdd(song)} className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-800 hover:bg-gray-700 active:bg-gray-600 text-white" title="Add to playlist">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
          </button>
          <button onClick={handleDownload} className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-800 hover:bg-gray-700 active:bg-gray-600 text-white" title="Download">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
}
