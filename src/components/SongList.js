import React, { useState, useEffect } from 'react';

const SongList = ({ onSelectSong, onCreateNew }) => {
  const [songs, setSongs] = useState([]);

  useEffect(() => {
    const savedSongs = localStorage.getItem('songstar-songs');
    if (savedSongs) {
      try {
        setSongs(JSON.parse(savedSongs));
      } catch (error) {
        console.error('Error loading songs:', error);
        setSongs([]);
      }
    }
  }, []);

  const deleteSong = (songId) => {
    const updatedSongs = songs.filter(song => song.id !== songId);
    setSongs(updatedSongs);
    localStorage.setItem('songstar-songs', JSON.stringify(updatedSongs));
  };

  const refreshSongs = () => {
    const savedSongs = localStorage.getItem('songstar-songs');
    if (savedSongs) {
      try {
        setSongs(JSON.parse(savedSongs));
      } catch (error) {
        console.error('Error loading songs:', error);
        setSongs([]);
      }
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h1 style={{
          fontSize: '1.75rem',
          fontWeight: '700',
          color: '#1c1e21',
          letterSpacing: '-0.01em',
          margin: '0'
        }}>My Songs</h1>
        <button 
          onClick={onCreateNew}
          className="btn btn-success btn-large btn-black-text"
        >
          ✨ Create New Song
        </button>
      </div>
      
      <div className="section-bg">
        <div className="flex items-center justify-between mb-4">
          <p style={{
            color: '#65676b',
            fontSize: '0.875rem',
            fontWeight: '500',
            margin: '0'
          }}>
            {songs.length === 0 ? 'No songs yet' : `${songs.length} song${songs.length !== 1 ? 's' : ''}`}
          </p>
          <button 
            onClick={refreshSongs}
            className="btn btn-secondary btn-small"
          >
            🔄 Refresh
          </button>
        </div>
      </div>
      
      {songs.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🎵</div>
          <h3 style={{ 
            marginBottom: '8px', 
            color: '#2563eb',
            fontSize: '1.3rem',
            fontWeight: '600'
          }}>
            Ready to Create Music?
          </h3>
          <p style={{ 
            marginBottom: '24px',
            color: '#6c757d',
            fontSize: '1rem'
          }}>
            No songs saved yet. Click the button above to start your songwriting journey!
          </p>
          <button 
            onClick={onCreateNew}
            className="btn btn-primary btn-black-text"
          >
            🎼 Write Your First Song
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {songs.map(song => (
            <div 
              key={song.id}
              className="song-item"
              style={{ 
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <div className="flex justify-between items-center">
                <div style={{ flex: 1 }} onClick={() => onSelectSong(song)}>
                  <h4 style={{ 
                    margin: '0 0 8px 0', 
                    color: '#2c3e50',
                    fontSize: '1.15rem',
                    fontWeight: '600'
                  }}>
                    {song.title}
                  </h4>
                  
                  {(song.author || song.coAuthor) && (
                    <div className="flex items-center gap-2 mb-2">
                      <span style={{ fontSize: '0.875rem' }}>👤</span>
                      <span style={{
                        fontSize: '0.875rem',
                        color: '#6c757d',
                        fontWeight: '500'
                      }}>
                        {song.author || 'Unknown Author'}
                        {song.coAuthor && ` & ${song.coAuthor}`}
                      </span>
                    </div>
                  )}
                  
                  {song.publisher && (
                    <div className="flex items-center gap-2 mb-2">
                      <span style={{ fontSize: '0.875rem' }}>🏢</span>
                      <span style={{
                        fontSize: '0.875rem',
                        color: '#7B2CBF',
                        fontWeight: '500'
                      }}>
                        {song.publisher}
                      </span>
                    </div>
                  )}
                  
                  {song.recordings && song.recordings.length > 0 && (
                    <div className="flex items-center gap-2 mb-2">
                      <span style={{ fontSize: '0.875rem' }}>🎤</span>
                      <span className="badge" style={{ 
                        background: '#FF6B35',
                        color: 'white',
                        fontSize: '0.75rem',
                        fontWeight: '600'
                      }}>
                        {song.recordings.length} recording{song.recordings.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  )}
                  
                  <p style={{ 
                    margin: '8px 0 0 0',
                    fontSize: '0.875rem',
                    color: '#6c757d',
                    fontWeight: '400'
                  }}>
                    {song.sections && song.sections.length > 0 
                      ? `${song.sections.length} section${song.sections.length !== 1 ? 's' : ''}`
                      : 'Traditional format'
                    } • Last updated {new Date(song.updatedAt || song.createdAt).toLocaleDateString()}
                  </p>
                </div>
                
                <div className="flex gap-2">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectSong(song);
                    }}
                    className="btn btn-primary btn-small btn-black-text"
                  >
                    ✏️ Edit
                  </button>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      if (window.confirm(`Are you sure you want to delete "${song.title}"?`)) {
                        deleteSong(song.id);
                      }
                    }}
                    className="btn btn-danger btn-small btn-black-text"
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SongList;
