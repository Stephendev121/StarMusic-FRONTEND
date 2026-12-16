await playlistAPI.delete(playlistId);
await playlistAPI.removeSong(playlistId, songId);
await songAPI.download(song._id, `${song.trackName}.mp3`);