import React, { useState } from 'react';
import './styles/LightDesignSystem.css';
import HomeScreen from './components/HomeScreen';
import SongEditor from './components/SongEditor';
import SongList from './components/SongList';
import Logo from './components/Logo';

function App() {
  const [currentView, setCurrentView] = useState('songs');
  const [selectedSong, setSelectedSong] = useState(null);

  const handleSelectSong = (song) => {
    setSelectedSong(song);
    setCurrentView('editor');
  };

  const handleCreateNewSong = () => {
    setSelectedSong(null);
    setCurrentView('editor');
  };

  const handleSongSaved = (savedSong) => {
    setSelectedSong(savedSong);
    console.log('Song saved:', savedSong);
  };

  const handleBackToSongs = () => {
    setSelectedSong(null);
    setCurrentView('songs');
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'home':
        return <HomeScreen />;
      case 'songs':
        return (
          <SongList 
            onSelectSong={handleSelectSong}
            onCreateNew={handleCreateNewSong}
          />
        );
      case 'editor':
        return (
          <SongEditor 
            selectedSong={selectedSong}
            onSongSaved={handleSongSaved}
            onBack={handleBackToSongs}
          />
        );
      default:
        return (
          <SongList 
            onSelectSong={handleSelectSong}
            onCreateNew={handleCreateNewSong}
          />
        );
    }
  };

  return (
    <div className="App" style={{ backgroundColor: '#ffffff', minHeight: '100vh' }}>
      <header className="app-header">
        <div className="container">
          <div className="flex justify-center items-center mb-2">
            <Logo size="large" />
          </div>
          <p style={{
            margin: '0',
            fontSize: '0.875rem',
            color: '#65676b',
            fontWeight: '400',
            letterSpacing: '0.25px',
            textAlign: 'center'
          }}>
            Professional Songwriting Studio
          </p>
        </div>
      </header>
      
      <nav className="app-nav">
        <div className="container">
          <div className="flex gap-2">
            <button 
              onClick={() => setCurrentView('songs')}
              className={`btn ${currentView === 'songs' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Logo size="small" />
              Songs
            </button>
            <button 
              onClick={() => setCurrentView('home')}
              className={`btn ${currentView === 'home' ? 'btn-primary' : 'btn-secondary'}`}
            >
              🏠 Home
            </button>
          </div>
        </div>
      </nav>
      
      <main className="container" style={{ backgroundColor: '#ffffff' }}>
        {renderCurrentView()}
      </main>
    </div>
  );
}

export default App;
