import React, { useState, useEffect } from 'react';
import { saveSong, updateSong, addRecordingToSong } from '../utils/songStorage';
import SongSections from './SongSections';
import SongExporter from './SongExporter';
import ImageUpload from './ImageUpload';
import AudioRecorder from './AudioRecorder';
import AIRhymingAssistant from './AIRhymingAssistant';

const SongEditor = ({ selectedSong, onSongSaved, onBack }) => {
  const [title, setTitle] = useState('');
  const [lyrics, setLyrics] = useState('');
  const [sections, setSections] = useState([]);
  const [author, setAuthor] = useState('');
  const [coAuthor, setCoAuthor] = useState('');
  const [publisher, setPublisher] = useState('');
  const [publisherLogo, setPublisherLogo] = useState('');
  const [recordings, setRecordings] = useState([]);
  const [editMode, setEditMode] = useState('sections'); // 'sections' or 'traditional'
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  // Load selected song data when component mounts or selectedSong changes
  useEffect(() => {
    if (selectedSong) {
      setTitle(selectedSong.title || '');
      setLyrics(selectedSong.lyrics || '');
      setSections(selectedSong.sections || []);
      setAuthor(selectedSong.author || '');
      setCoAuthor(selectedSong.coAuthor || '');
      setPublisher(selectedSong.publisher || '');
      setPublisherLogo(selectedSong.publisherLogo || '');
      setRecordings(selectedSong.recordings || []);
    } else {
      setTitle('');
      setLyrics('');
      setSections([]);
      setAuthor('');
      setCoAuthor('');
      setPublisher('');
      setPublisherLogo('');
      setRecordings([]);
    }
  }, [selectedSong]);

  // Sync traditional lyrics with sections when switching modes
  useEffect(() => {
    if (editMode === 'traditional' && sections.length > 0) {
      // Convert sections to traditional lyrics format
      const combinedLyrics = sections
        .sort((a, b) => a.order - b.order)
        .filter(section => section.content.trim())
        .map(section => `[${section.type}]\n${section.content.trim()}`)
        .join('\n\n');
      setLyrics(combinedLyrics);
    }
  }, [editMode, sections]);

  // Parse traditional lyrics back to sections when switching to sections mode
  const parseLyricsToSections = (lyricsText) => {
    if (!lyricsText.trim()) return [];
    
    const lines = lyricsText.split('\n');
    const newSections = [];
    let currentSection = null;
    let order = 0;

    lines.forEach(line => {
      const sectionMatch = line.match(/^\[([^\]]+)\]$/);
      
      if (sectionMatch) {
        // Found a section header
        if (currentSection && currentSection.content.trim()) {
          newSections.push(currentSection);
        }
        currentSection = {
          id: Date.now().toString() + Math.random().toString(36).substr(2),
          type: sectionMatch[1],
          content: '',
          order: order++
        };
      } else if (currentSection) {
        // Add content to current section
        currentSection.content += line + '\n';
      } else if (line.trim()) {
        // Content without section header - create a default section
        if (!currentSection) {
          currentSection = {
            id: Date.now().toString() + Math.random().toString(36).substr(2),
            type: 'Verse 1',
            content: '',
            order: order++
          };
        }
        currentSection.content += line + '\n';
      }
    });

    // Add the last section
    if (currentSection && currentSection.content.trim()) {
      newSections.push(currentSection);
    }

    return newSections.map(section => ({
      ...section,
      content: section.content.trim()
    }));
  };

  const handleSave = async () => {
    if (!title.trim()) {
      alert('Please enter a song title');
      return;
    }

    setIsSaving(true);
    setSaveMessage('');

    try {
      let savedSong;
      if (selectedSong) {
        // Update existing song
        savedSong = updateSong(selectedSong.id, title, lyrics, sections, author, coAuthor, publisher, publisherLogo, recordings);
      } else {
        // Create new song
        savedSong = saveSong(title, lyrics, sections, author, coAuthor, publisher, publisherLogo, recordings);
      }

      if (savedSong) {
        setSaveMessage('Song saved successfully!');
        if (onSongSaved) {
          onSongSaved(savedSong);
        }
        
        // Clear the form for new songs
        if (!selectedSong) {
          setTitle('');
          setLyrics('');
          setSections([]);
          setAuthor('');
          setCoAuthor('');
          setPublisher('');
          setPublisherLogo('');
          setRecordings([]);
        }
      } else {
        setSaveMessage('Error saving song. Please try again.');
      }
    } catch (error) {
      console.error('Error saving song:', error);
      setSaveMessage('Error saving song. Please try again.');
    }

    setIsSaving(false);
    
    // Clear message after 3 seconds
    setTimeout(() => setSaveMessage(''), 3000);
  };

  const handleRecordingComplete = (recording) => {
    // Add the recording to the current state
    const updatedRecordings = [...recordings, recording];
    setRecordings(updatedRecordings);
    
    // If this is an existing song, also save it to the database
    if (selectedSong) {
      addRecordingToSong(selectedSong.id, recording);
    }
  };

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear all content?')) {
      setTitle('');
      setLyrics('');
      setSections([]);
      setAuthor('');
      setCoAuthor('');
      setPublisher('');
      setPublisherLogo('');
      setSaveMessage('');
    }
  };

  const handleModeChange = (newMode) => {
    if (newMode === 'sections' && editMode === 'traditional' && lyrics.trim()) {
      // Convert traditional lyrics to sections
      const parsedSections = parseLyricsToSections(lyrics);
      if (parsedSections.length > 0) {
        setSections(parsedSections);
      }
    }
    setEditMode(newMode);
  };

    return (
    <div>
      {/* Publisher Logo Display at Top */}
      {publisherLogo && (
        <div style={{
          textAlign: 'center',
          marginBottom: '20px',
          padding: '15px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          border: '1px solid #e9ecef'
        }}>
          <img
            src={publisherLogo}
            alt="Publisher logo"
            style={{
              maxWidth: '300px',
              maxHeight: '80px',
              objectFit: 'contain'
            }}
          />
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ 
          color: '#1c1e21', 
          fontSize: '1.5rem', 
          fontWeight: '600', 
          margin: '0' 
        }}>
          {selectedSong ? 'Edit Song' : '✨ Create New Song'}
        </h2>
        {onBack && (
          <button 
            onClick={onBack}
            className="btn btn-secondary"
          >
            ← Back to Songs
          </button>
        )}
      </div>      <div style={{ marginBottom: '15px' }}>
        <label htmlFor="songTitle" style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
          Song Title:
        </label>
        <input
          id="songTitle"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter song title..."
          style={{
            width: '100%',
            padding: '8px',
            fontSize: '16px',
            border: '1px solid #ddd',
            borderRadius: '4px'
          }}
        />
      </div>

      {/* Author Fields */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
        <div style={{ flex: 1 }}>
          <label htmlFor="songAuthor" style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Author:
          </label>
          <input
            id="songAuthor"
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Enter author name..."
            style={{
              width: '100%',
              padding: '8px',
              fontSize: '14px',
              border: '1px solid #ddd',
              borderRadius: '4px'
            }}
          />
        </div>
        <div style={{ flex: 1 }}>
          <label htmlFor="songCoAuthor" style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Co-Author:
          </label>
          <input
            id="songCoAuthor"
            type="text"
            value={coAuthor}
            onChange={(e) => setCoAuthor(e.target.value)}
            placeholder="Enter co-author name (optional)..."
            style={{
              width: '100%',
              padding: '8px',
              fontSize: '14px',
              border: '1px solid #ddd',
              borderRadius: '4px'
            }}
          />
        </div>
      </div>

      {/* Publisher Field */}
      <div style={{ marginBottom: '15px' }}>
        <label htmlFor="songPublisher" style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
          Publisher:
        </label>
        <input
          id="songPublisher"
          type="text"
          value={publisher}
          onChange={(e) => setPublisher(e.target.value)}
          placeholder="Enter publisher name (optional)..."
          style={{
            width: '100%',
            padding: '8px',
            fontSize: '14px',
            border: '1px solid #ddd',
            borderRadius: '4px'
          }}
        />
      </div>

      {/* Publisher Logo Upload */}
      <ImageUpload
        currentImage={publisherLogo}
        onImageChange={setPublisherLogo}
        label="Publisher Logo"
      />

      {/* Edit Mode Toggle */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ 
          display: 'flex', 
          backgroundColor: '#f8f9fa', 
          borderRadius: '8px', 
          padding: '4px',
          border: '1px solid #ddd'
        }}>
          <button
            onClick={() => handleModeChange('sections')}
            className={`btn ${editMode === 'sections' ? 'btn-primary' : 'btn-secondary'}`}
            style={{
              flex: 1,
              margin: '2px'
            }}
          >
            📋 Sections Mode
          </button>
          <button
            onClick={() => handleModeChange('traditional')}
            className={`btn ${editMode === 'traditional' ? 'btn-primary' : 'btn-secondary'}`}
            style={{
              flex: 1,
              margin: '2px'
            }}
          >
            📝 Traditional Mode
          </button>
        </div>
        <p style={{ fontSize: '0.75rem', color: '#65676b', margin: '5px 0 0 0' }}>
          {editMode === 'sections' 
            ? 'Organize your song with structured sections (Intro, Verse, Chorus, etc.)'
            : 'Write your song in a single text area (traditional format)'
          }
        </p>
      </div>

      {/* Content Area based on edit mode */}
      {editMode === 'sections' ? (
        <div style={{ marginBottom: '15px' }}>
          <SongSections 
            sections={sections}
            onSectionsChange={setSections}
          />
        </div>
      ) : (
        <div style={{ marginBottom: '15px' }}>
          <AIRhymingAssistant
            text={lyrics}
            onTextChange={setLyrics}
            placeholder="Enter your song lyrics here... Select any word and click 'Find Rhymes' for AI-powered suggestions!"
            rows={15}
          />
        </div>
      )}

            <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className={`btn btn-black-text ${isSaving ? 'btn-secondary' : 'btn-success'}`}
          style={{
            cursor: isSaving ? 'not-allowed' : 'pointer'
          }}
        >
          {isSaving ? 'Saving...' : (selectedSong ? 'Update Song' : 'Save Song')}
        </button>
        <button 
          onClick={handleClear}
          className="btn btn-danger btn-black-text"
        >
          Clear All
        </button>
      </div>

      {saveMessage && (
        <div style={{
          padding: '10px',
          marginTop: '10px',
          borderRadius: '4px',
          backgroundColor: saveMessage.includes('Error') ? '#ffebee' : '#e8f5e8',
          color: saveMessage.includes('Error') ? '#c62828' : '#2e7d32',
          border: `1px solid ${saveMessage.includes('Error') ? '#ef5350' : '#4caf50'}`
        }}>
          {saveMessage}
        </div>
      )}

      {/* Audio Recorder Section */}
      <AudioRecorder
        songTitle={title}
        onRecordingComplete={handleRecordingComplete}
      />

      {/* Export and Print Section */}
      <SongExporter 
        title={title}
        sections={sections}
        lyrics={lyrics}
        editMode={editMode}
        author={author}
        coAuthor={coAuthor}
        publisher={publisher}
        publisherLogo={publisherLogo}
        recordings={recordings}
      />
    </div>
  );
};

export default SongEditor;