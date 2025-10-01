// Utility functions for managing songs in localStorage

const SONGS_KEY = 'songstar-songs';

// Generate a unique ID for new songs
const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Get all songs from localStorage
export const getSongs = () => {
  try {
    const songs = localStorage.getItem(SONGS_KEY);
    return songs ? JSON.parse(songs) : [];
  } catch (error) {
    console.error('Error getting songs from localStorage:', error);
    return [];
  }
};

// Save a song to localStorage
export const saveSong = (title, lyrics, sections = [], author = '', coAuthor = '', publisher = '', publisherLogo = '', recordings = []) => {
  try {
    const songs = getSongs();
    const newSong = {
      id: generateId(),
      title: title.trim() || 'Untitled Song',
      lyrics: lyrics || '',
      sections: sections || [],
      author: author.trim() || '',
      coAuthor: coAuthor.trim() || '',
      publisher: publisher.trim() || '',
      publisherLogo: publisherLogo || '', // Base64 encoded image data
      recordings: recordings || [], // Array of audio recordings
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    songs.push(newSong);
    localStorage.setItem(SONGS_KEY, JSON.stringify(songs));
    return newSong;
  } catch (error) {
    console.error('Error saving song to localStorage:', error);
    return null;
  }
};

// Update an existing song
export const updateSong = (songId, title, lyrics, sections = [], author = '', coAuthor = '', publisher = '', publisherLogo = '', recordings = []) => {
  try {
    const songs = getSongs();
    const songIndex = songs.findIndex(song => song.id === songId);
    
    if (songIndex !== -1) {
      songs[songIndex] = {
        ...songs[songIndex],
        title: title.trim() || 'Untitled Song',
        lyrics: lyrics || '',
        sections: sections || [],
        author: author.trim() || '',
        coAuthor: coAuthor.trim() || '',
        publisher: publisher.trim() || '',
        publisherLogo: publisherLogo || '',
        recordings: recordings || [],
        updatedAt: new Date().toISOString()
      };
      
      localStorage.setItem(SONGS_KEY, JSON.stringify(songs));
      return songs[songIndex];
    }
    return null;
  } catch (error) {
    console.error('Error updating song in localStorage:', error);
    return null;
  }
};

// Delete a song from localStorage
export const deleteSong = (songId) => {
  try {
    const songs = getSongs();
    const filteredSongs = songs.filter(song => song.id !== songId);
    localStorage.setItem(SONGS_KEY, JSON.stringify(filteredSongs));
    return true;
  } catch (error) {
    console.error('Error deleting song from localStorage:', error);
    return false;
  }
};

// Get a specific song by ID
export const getSongById = (songId) => {
  const songs = getSongs();
  return songs.find(song => song.id === songId) || null;
};

// Add a recording to a song
export const addRecordingToSong = (songId, recording) => {
  try {
    const songs = getSongs();
    const songIndex = songs.findIndex(song => song.id === songId);
    
    if (songIndex !== -1) {
      if (!songs[songIndex].recordings) {
        songs[songIndex].recordings = [];
      }
      songs[songIndex].recordings.push(recording);
      songs[songIndex].updatedAt = new Date().toISOString();
      
      localStorage.setItem(SONGS_KEY, JSON.stringify(songs));
      return songs[songIndex];
    }
    return null;
  } catch (error) {
    console.error('Error adding recording to song:', error);
    return null;
  }
};

// Remove a recording from a song
export const removeRecordingFromSong = (songId, recordingId) => {
  try {
    const songs = getSongs();
    const songIndex = songs.findIndex(song => song.id === songId);
    
    if (songIndex !== -1 && songs[songIndex].recordings) {
      songs[songIndex].recordings = songs[songIndex].recordings.filter(
        recording => recording.id !== recordingId
      );
      songs[songIndex].updatedAt = new Date().toISOString();
      
      localStorage.setItem(SONGS_KEY, JSON.stringify(songs));
      return songs[songIndex];
    }
    return null;
  } catch (error) {
    console.error('Error removing recording from song:', error);
    return null;
  }
};