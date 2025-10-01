import React, { useState, useRef, useEffect } from 'react';

const AIRhymingAssistant = ({ text, onTextChange, placeholder, rows = 4, style = {} }) => {
  const [selectedWord, setSelectedWord] = useState('');
  const [showRhymes, setShowRhymes] = useState(false);
  const [rhymes, setRhymes] = useState([]);
  const [loadingRhymes, setLoadingRhymes] = useState(false);
  const [selectionStart, setSelectionStart] = useState(0);
  const [selectionEnd, setSelectionEnd] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [showCustomSection, setShowCustomSection] = useState(false);
  const [customSectionName, setCustomSectionName] = useState('');
  const textareaRef = useRef(null);
  
  const rhymesPerPage = 12;

  // AI-Powered Rhyming using DataMuse API + fallback dictionary
  const getRhymes = async (word) => {
    if (!word) return [];
    
    try {
      // First try the DataMuse API for diverse, AI-powered rhymes
      const response = await fetch(`https://api.datamuse.com/words?rel_rhy=${encodeURIComponent(word.toLowerCase())}&max=20`);
      
      if (response.ok) {
        const apiRhymes = await response.json();
        const rhymeWords = apiRhymes.map(item => item.word);
        
        // If we got good results from the API, use them
        if (rhymeWords.length > 0) {
          return rhymeWords.slice(0, 15); // Limit to 15 diverse rhymes
        }
      }
    } catch (error) {
      console.log('API unavailable, using fallback dictionary');
    }
    
    // Fallback to local dictionary if API fails or returns no results
    return getLocalRhymes(word);
  };

  // Local rhyme dictionary as fallback
  const getLocalRhymes = (word) => {
    if (!word) return [];
    
    const rhymeDatabase = {
      // Emotions & Feelings
      'love': ['above', 'dove', 'shove', 'glove', 'thereof', 'enough'],
      'heart': ['part', 'start', 'art', 'smart', 'apart', 'chart'],
      'soul': ['whole', 'goal', 'roll', 'control', 'console', 'patrol'],
      'mind': ['find', 'kind', 'bind', 'behind', 'remind', 'blind'],
      'pain': ['rain', 'gain', 'main', 'train', 'explain', 'remain'],
      'joy': ['boy', 'toy', 'employ', 'destroy', 'enjoy', 'annoy'],
      'fear': ['tear', 'clear', 'near', 'year', 'appear', 'disappear'],
      'hope': ['cope', 'scope', 'rope', 'slope', 'elope', 'envelope'],
      'dream': ['cream', 'stream', 'team', 'scheme', 'extreme', 'supreme'],
      'fire': ['desire', 'inspire', 'require', 'admire', 'retire', 'acquire'],
      
      // Time & Life
      'time': ['rhyme', 'climb', 'prime', 'sublime', 'paradigm', 'chime'],
      'life': ['wife', 'knife', 'strife', 'rife', 'wildlife', 'midlife'],
      'day': ['way', 'say', 'play', 'stay', 'away', 'today'],
      'night': ['light', 'sight', 'right', 'bright', 'flight', 'height'],
      'year': ['fear', 'tear', 'clear', 'near', 'appear', 'disappear'],
      'moment': ['component', 'opponent', 'proponent'],
      'forever': ['never', 'whatever', 'whenever', 'however', 'endeavor'],
      
      // Nature & World
      'sun': ['run', 'fun', 'done', 'one', 'begun', 'everyone'],
      'moon': ['soon', 'tune', 'June', 'afternoon', 'cartoon', 'balloon'],
      'star': ['far', 'car', 'are', 'bar', 'guitar', 'bizarre'],
      'sky': ['high', 'fly', 'why', 'try', 'goodbye', 'supply'],
      'sea': ['free', 'be', 'see', 'tree', 'key', 'harmony'],
      'wind': ['kind', 'find', 'mind', 'behind', 'remind', 'blind'],
      'rain': ['pain', 'gain', 'main', 'train', 'explain', 'remain'],
      'flower': ['power', 'tower', 'hour', 'shower', 'devour'],
      'tree': ['free', 'be', 'see', 'sea', 'key', 'harmony'],
      'world': ['unfurled', 'swirled', 'hurled', 'twirled'],
      
      // Music & Sound
      'sound': ['found', 'ground', 'round', 'bound', 'profound'],
      'music': ['acoustic', 'therapeutic'],
      'beat': ['sweet', 'meet', 'heat', 'treat', 'street', 'feet'],
      'rhythm': ['prism', 'chasm'],
      'melody': ['memory', 'energy', 'symphony'],
      
      // Common words
      'and': ['hand', 'land', 'band', 'grand', 'stand', 'understand'],
      'the': ['be', 'free', 'see', 'tree', 'key', 'sea', 'me'],
      'you': ['blue', 'true', 'new', 'through', 'few', 'crew'],
      'me': ['be', 'free', 'see', 'tree', 'key', 'sea', 'three'],
      'we': ['be', 'free', 'see', 'tree', 'key', 'sea', 'me'],
      'all': ['call', 'fall', 'wall', 'small', 'tall', 'ball'],
      'now': ['how', 'wow', 'cow', 'bow', 'vow', 'allow'],
      'here': ['near', 'year', 'clear', 'dear', 'fear', 'tear'],
      'there': ['care', 'where', 'share', 'dare', 'fair', 'hair'],
      'when': ['then', 'ten', 'pen', 'men', 'again', 'den'],
      'will': ['still', 'hill', 'fill', 'skill', 'thrill', 'until'],
      'can': ['man', 'plan', 'ran', 'began', 'span', 'fan'],
      'get': ['let', 'set', 'met', 'net', 'bet', 'yet', 'forget'],
      'go': ['know', 'show', 'grow', 'flow', 'slow', 'glow', 'below'],
      'come': ['some', 'from', 'become', 'overcome'],
      'take': ['make', 'break', 'shake', 'wake', 'lake', 'mistake'],
      'give': ['live', 'forgive', 'relive'],
      'want': ['haunt', 'taunt', 'flaunt'],
      'need': ['feed', 'seed', 'speed', 'indeed', 'succeed', 'freed'],
      'think': ['drink', 'link', 'sink', 'pink', 'brink'],
      'feel': ['real', 'deal', 'heal', 'steal', 'wheel', 'meal', 'reveal'],
      'know': ['go', 'show', 'grow', 'flow', 'slow', 'glow', 'below'],
      'look': ['took', 'book', 'cook', 'hook', 'shook', 'brook'],
      'see': ['be', 'free', 'tree', 'key', 'sea', 'harmony', 'me'],
      'make': ['take', 'break', 'shake', 'wake', 'lake', 'mistake'],
      'back': ['track', 'pack', 'black', 'crack', 'attack', 'lack'],
      'way': ['day', 'say', 'play', 'stay', 'away', 'today'],
      'good': ['should', 'would', 'could', 'stood', 'understood', 'wood'],
      'new': ['you', 'blue', 'true', 'through', 'few', 'crew'],
      'first': ['thirst', 'worst', 'burst', 'rehearsed'],
      'last': ['fast', 'past', 'cast', 'vast', 'contrast', 'blast'],
      'long': ['song', 'strong', 'wrong', 'along', 'belong', 'prolong'],
      'great': ['late', 'fate', 'wait', 'create', 'celebrate', 'debate'],
      'little': ['middle', 'riddle', 'fiddle'],
      'old': ['told', 'cold', 'bold', 'gold', 'hold', 'fold'],
      'right': ['night', 'light', 'sight', 'bright', 'flight', 'height'],
      'home': ['dome', 'roam', 'foam', 'chrome', 'genome'],
      'man': ['can', 'plan', 'ran', 'began', 'span', 'fan'],
      'woman': ['human'],
      'place': ['space', 'face', 'race', 'grace', 'embrace', 'replace'],
      'work': ['clerk', 'jerk', 'quirk', 'lurk'],
      'hand': ['and', 'land', 'band', 'grand', 'stand', 'understand'],
      'eye': ['sky', 'high', 'fly', 'why', 'try', 'goodbye'],
      'face': ['place', 'space', 'race', 'grace', 'embrace', 'replace']
    };

    const lowercaseWord = word.toLowerCase();
    
    // Direct match
    if (rhymeDatabase[lowercaseWord]) {
      return rhymeDatabase[lowercaseWord];
    }
    
    // Pattern matching for words not in database
    const allRhymes = [];
    
    // Try to find rhymes by matching word endings
    for (let endLength = 3; endLength >= 2; endLength--) {
      if (lowercaseWord.length >= endLength) {
        const wordEnding = lowercaseWord.slice(-endLength);
        
        Object.entries(rhymeDatabase).forEach(([key, values]) => {
          if (key.endsWith(wordEnding) && key !== lowercaseWord && key.length > 2) {
            allRhymes.push(key);
          }
          values.forEach(rhyme => {
            if (rhyme.endsWith(wordEnding) && rhyme !== lowercaseWord && rhyme.length > 2) {
              allRhymes.push(rhyme);
            }
          });
        });
        
        if (allRhymes.length > 0) break; // Found matches with this ending length
      }
    }

    return [...new Set(allRhymes)].slice(0, 12); // Remove duplicates and limit results
  };

  const handleTextSelection = () => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    
    if (start === end) {
      // No selection, hide rhymes
      setShowRhymes(false);
      setSelectedWord('');
      return;
    }

    const selectedText = text.substring(start, end).trim();
    
    // Only process single word selections
    if (selectedText && !selectedText.includes(' ') && selectedText.length > 1) {
      setSelectedWord(selectedText);
      setSelectionStart(start);
      setSelectionEnd(end);
    } else {
      setSelectedWord('');
      setShowRhymes(false);
    }
  };

  const handleAIRhymeClick = async () => {
    if (!selectedWord) {
      alert('Please select a single word first to find rhymes');
      return;
    }

    // Force modal to front immediately
    setIsActive(true);
    setShowRhymes(true);
    setLoadingRhymes(true);
    setRhymes([]);
    setCurrentPage(1); // Reset to first page
    setIsExpanded(false); // Start in collapsed mode

    // Small delay to ensure DOM update
    setTimeout(() => {
      setIsActive(true);
    }, 10);

    try {
      const foundRhymes = await getRhymes(selectedWord);
      setRhymes(foundRhymes);
    } catch (error) {
      console.error('Error finding rhymes:', error);
      setRhymes([]);
    } finally {
      setLoadingRhymes(false);
    }
  };

  const insertRhyme = (rhyme) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    // Get current cursor position
    const cursorPos = textarea.selectionStart;
    
    // Find the end of the current line
    const beforeCursor = text.substring(0, cursorPos);
    const afterCursor = text.substring(cursorPos);
    
    // Find where current line ends
    const nextNewlineIndex = afterCursor.indexOf('\n');
    const currentLineEnd = nextNewlineIndex === -1 ? text.length : cursorPos + nextNewlineIndex;
    
    // Insert rhyme on the next line with movement controls
    const beforeCurrentLineEnd = text.substring(0, currentLineEnd);
    const afterCurrentLineEnd = text.substring(currentLineEnd);
    const rhymeWithControls = `\n${rhyme} ←→`;
    const newText = beforeCurrentLineEnd + rhymeWithControls + afterCurrentLineEnd;
    
    onTextChange(newText);
    setShowRhymes(false);
    setSelectedWord('');
    setCurrentPage(1);
    setIsExpanded(false);
    setIsActive(false);
    
    // Focus back to textarea and position cursor at end of inserted rhyme
    setTimeout(() => {
      textarea.focus();
      const newCursorPos = currentLineEnd + 1 + rhyme.length;
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 100);
  };

  // Helper function to move word left/right within a line
  const moveWordHorizontally = (direction) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const cursorPos = textarea.selectionStart;
    const lines = text.split('\n');
    
    // Find which line the cursor is on
    let currentPos = 0;
    let currentLineIndex = 0;
    
    for (let i = 0; i < lines.length; i++) {
      if (currentPos + lines[i].length >= cursorPos) {
        currentLineIndex = i;
        break;
      }
      currentPos += lines[i].length + 1; // +1 for newline
    }
    
    const currentLine = lines[currentLineIndex];
    const words = currentLine.split(' ').filter(word => word.trim() !== '');
    
    if (words.length <= 1) return; // Can't move if only one word or less
    
    // Find cursor position within the line
    const lineStartPos = currentPos;
    const cursorInLine = cursorPos - lineStartPos;
    
    // Find which word the cursor is in/near
    let wordIndex = 0;
    let wordPos = 0;
    
    for (let i = 0; i < words.length; i++) {
      const wordEnd = wordPos + words[i].length;
      if (cursorInLine >= wordPos && cursorInLine <= wordEnd + 1) {
        wordIndex = i;
        break;
      }
      wordPos += words[i].length + 1; // +1 for space
    }
    
    // Calculate new word position
    let newWordIndex = wordIndex;
    if (direction === 'left' && wordIndex > 0) {
      newWordIndex = wordIndex - 1;
    } else if (direction === 'right' && wordIndex < words.length - 1) {
      newWordIndex = wordIndex + 1;
    } else {
      return; // Can't move further
    }
    
    // Swap words
    const wordToMove = words[wordIndex];
    const targetWord = words[newWordIndex];
    words[wordIndex] = targetWord;
    words[newWordIndex] = wordToMove;
    
    // Reconstruct the line and text
    lines[currentLineIndex] = words.join(' ');
    const newText = lines.join('\n');
    onTextChange(newText);
    
    // Update cursor position to follow the moved word
    setTimeout(() => {
      textarea.focus();
      let newCursorPos = lineStartPos;
      for (let i = 0; i < newWordIndex; i++) {
        newCursorPos += words[i].length + 1;
      }
      newCursorPos += Math.floor(wordToMove.length / 2); // Position in middle of moved word
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 50);
  };

  // Keyboard event handler for arrow keys
  const handleKeyDown = (e) => {
    if (e.ctrlKey || e.metaKey) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        moveWordHorizontally('left');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        moveWordHorizontally('right');
      }
    }
  };

  // Custom section functionality
  const addCustomSection = () => {
    if (!customSectionName.trim()) {
      alert('Please enter a section name');
      return;
    }
    
    const textarea = textareaRef.current;
    if (!textarea) return;

    // Get current cursor position
    const cursorPos = textarea.selectionStart;
    
    // Create section header and spacing
    const sectionHeader = `\n\n[${customSectionName.trim()}]\n`;
    
    // Insert at cursor position
    const beforeCursor = text.substring(0, cursorPos);
    const afterCursor = text.substring(cursorPos);
    const newText = beforeCursor + sectionHeader + afterCursor;
    
    onTextChange(newText);
    setShowCustomSection(false);
    setCustomSectionName('');
    
    // Focus back to textarea and position cursor after section header
    setTimeout(() => {
      textarea.focus();
      const newCursorPos = cursorPos + sectionHeader.length;
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 100);
  };

  const handleCustomSectionSubmit = (e) => {
    e.preventDefault();
    addCustomSection();
  };

  // Pagination helpers
  const totalPages = Math.ceil(rhymes.length / rhymesPerPage);
  const startIndex = (currentPage - 1) * rhymesPerPage;
  const endIndex = startIndex + rhymesPerPage;
  const currentRhymes = rhymes.slice(startIndex, endIndex);

  const goToPage = (page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  const highlightedText = () => {
    if (!selectedWord || !text) return text;
    
    const regex = new RegExp(`\\b${selectedWord}\\b`, 'gi');
    return text.replace(regex, `**${selectedWord}**`);
  };

  return (
    <div style={{ position: 'relative', ...style }}>
      {/* Word Selection Display */}
      {selectedWord && (
        <div style={{
          position: 'absolute',
          top: '-35px',
          left: '8px',
          backgroundColor: '#1877f2',
          color: 'white',
          padding: '4px 12px',
          borderRadius: '12px',
          fontSize: '12px',
          zIndex: 10000,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
        }}>
          <span style={{ fontSize: '10px' }}>
            Selected: "{selectedWord}"
          </span>
          <button
            onClick={handleAIRhymeClick}
            className="btn btn-primary btn-black-text"
            style={{ 
              fontSize: '0.75rem', 
              padding: '4px 8px',
              minHeight: 'auto'
            }}
            disabled={loadingRhymes}
          >
            {loadingRhymes ? '🔄 Finding...' : '🎭 Find Rhymes'}
          </button>
        </div>
      )}

      <div style={{ position: 'relative' }}>
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          onSelect={handleTextSelection}
          onMouseUp={handleTextSelection}
          onKeyUp={handleTextSelection}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          rows={rows}
          style={{
            width: '100%',
            padding: '8px',
            fontSize: '14px',
            border: '1px solid #ddd',
            borderRadius: '4px',
            fontFamily: 'system-ui, -apple-system, sans-serif',
            resize: 'vertical',
            lineHeight: '1.5'
          }}
        />
      </div>

      <div style={{
        fontSize: '12px',
        color: '#666',
        marginTop: '5px',
        textAlign: 'center',
        fontStyle: 'italic'
      }}>
        💡 Tip: Select any word and click "Find Rhymes" for AI-powered suggestions<br/>
        🔄 Use Cmd/Ctrl + ← → to move words left/right within a line
      </div>

      {/* Custom Section Button */}
      <div style={{ 
        marginTop: '10px', 
        textAlign: 'center' 
      }}>
        <button
          onClick={() => setShowCustomSection(true)}
          className="btn btn-outline-primary btn-black-text"
          style={{
            fontSize: '12px',
            padding: '6px 12px',
            minHeight: 'auto',
            borderRadius: '20px'
          }}
        >
          ➕ Add Custom Section
        </button>
      </div>

      {/* BULLETPROOF SOLID WHITE MODAL - ZERO TRANSPARENCY */}
      {showRhymes && (
        <>
          {/* Dark Backdrop */}
          <div 
            style={{
              position: 'fixed !important',
              top: '0 !important',
              left: '0 !important',
              right: '0 !important',
              bottom: '0 !important',
              backgroundColor: 'rgba(0,0,0,0.8) !important',
              zIndex: '999999 !important',
              pointerEvents: 'auto !important'
            }}
            onClick={() => {
              setShowRhymes(false);
              setIsActive(false);
            }}
          />
          
          {/* MAIN MODAL CONTAINER - TRIPLE WHITE PROTECTION */}
          <div 
            style={{
              position: 'fixed !important',
              top: '50% !important',
              left: '50% !important',
              transform: 'translate(-50%, -50%) !important',
              width: (isExpanded ? '700px' : '450px') + ' !important',
              maxHeight: (isExpanded ? '80vh' : '500px') + ' !important',
              backgroundColor: '#ffffff !important',
              border: '10px solid #ffffff !important',
              borderRadius: '12px !important',
              zIndex: '1000000 !important',
              pointerEvents: 'auto !important',
              boxShadow: '0 0 0 10px #ffffff, inset 0 0 0 10px #ffffff !important',
              opacity: '1 !important',
              display: 'flex !important',
              flexDirection: 'column !important',
              backdropFilter: 'none !important',
              WebkitBackdropFilter: 'none !important',
              outline: '3px solid #1877f2 !important',
              outlineOffset: '5px !important'
            }}
            onClick={(e) => {
              e.stopPropagation();
              setIsActive(true);
            }}
          >
          {/* HEADER SECTION - SOLID WHITE */}
          <div style={{ 
            padding: '15px !important',
            borderBottom: '1px solid #e9ecef !important',
            display: 'flex !important',
            justifyContent: 'space-between !important',
            alignItems: 'center !important',
            backgroundColor: '#ffffff !important',
            borderTopLeftRadius: '8px !important',
            borderTopRightRadius: '8px !important',
            opacity: '1 !important'
          }}>
            <div style={{ backgroundColor: '#ffffff !important' }}>
              <h4 style={{ 
                margin: '0 0 5px 0 !important', 
                color: '#1877f2 !important',
                fontSize: '16px !important',
                backgroundColor: '#ffffff !important'
              }}>
                🎭 Rhymes for "{selectedWord}"
              </h4>
              <p style={{ 
                margin: '0 !important', 
                fontSize: '12px !important', 
                color: '#65676b !important',
                backgroundColor: '#ffffff !important'
              }}>
                Click any word to insert it at your cursor position
              </p>
            </div>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="btn btn-outline-secondary btn-black-text"
              style={{ 
                fontSize: '12px !important',
                padding: '4px 8px !important',
                minHeight: 'auto !important',
                backgroundColor: '#ffffff !important'
              }}
            >
              {isExpanded ? '📥 Collapse' : '📤 Expand'}
            </button>
          </div>

          {/* CONTENT SECTION - SOLID WHITE */}
          <div style={{ 
            padding: '15px !important',
            flex: '1 !important',
            overflowY: 'auto !important',
            minHeight: (isExpanded ? '300px' : '150px') + ' !important',
            maxHeight: (isExpanded ? '400px' : '200px') + ' !important',
            backgroundColor: '#ffffff !important',
            opacity: '1 !important'
          }}>
            {loadingRhymes ? (
              <div style={{ 
                textAlign: 'center !important', 
                padding: '30px !important',
                color: '#1877f2 !important',
                backgroundColor: '#ffffff !important'
              }}>
                <div style={{ fontSize: '24px !important', marginBottom: '10px !important', backgroundColor: '#ffffff !important' }}>🎵</div>
                <div style={{ fontSize: '14px !important', marginBottom: '5px !important', backgroundColor: '#ffffff !important' }}>Finding creative rhymes...</div>
                <div style={{ fontSize: '12px !important', color: '#65676b !important', backgroundColor: '#ffffff !important' }}>
                  Using AI-powered rhyming dictionary
                </div>
              </div>
            ) : currentRhymes.length > 0 ? (
              <div style={{ 
                display: 'grid !important', 
                gridTemplateColumns: (isExpanded ? 'repeat(auto-fill, minmax(90px, 1fr))' : 'repeat(auto-fill, minmax(80px, 1fr))') + ' !important', 
                gap: '8px !important',
                backgroundColor: '#ffffff !important'
              }}>
                {currentRhymes.map((rhyme, index) => (
                  <button
                    key={startIndex + index}
                    onClick={() => insertRhyme(rhyme)}
                    className="btn btn-secondary btn-black-text"
                    style={{
                      fontSize: (isExpanded ? '13px' : '12px') + ' !important',
                      padding: (isExpanded ? '8px 10px' : '6px 8px') + ' !important',
                      minHeight: 'auto !important',
                      textAlign: 'center !important',
                      transition: 'all 0.2s ease !important',
                      transform: (isActive ? 'scale(1.02)' : 'scale(1)') + ' !important',
                      boxShadow: (isActive ? '0 2px 8px rgba(24,119,242,0.3)' : 'none') + ' !important',
                      backgroundColor: '#ffffff !important'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.transform = 'scale(1.05)';
                      e.target.style.boxShadow = '0 3px 12px rgba(24,119,242,0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = isActive ? 'scale(1.02)' : 'scale(1)';
                      e.target.style.boxShadow = isActive ? '0 2px 8px rgba(24,119,242,0.3)' : 'none';
                    }}
                  >
                    {rhyme}
                  </button>
                ))}
              </div>
            ) : (
              <p style={{ 
                textAlign: 'center !important', 
                color: '#65676b !important',
                fontSize: '14px !important',
                margin: '20px 0 !important',
                backgroundColor: '#ffffff !important'
              }}>
                No rhymes found for "{selectedWord}"
                <br />
                <span style={{ fontSize: '12px !important', backgroundColor: '#ffffff !important' }}>
                  Try a different word or check spelling
                </span>
              </p>
            )}
          </div>

          {/* PAGINATION SECTION - SOLID WHITE */}
          {!loadingRhymes && rhymes.length > rhymesPerPage && (
            <div style={{ 
              padding: '10px 15px !important',
              borderTop: '1px solid #e9ecef !important',
              display: 'flex !important',
              justifyContent: 'space-between !important',
              alignItems: 'center !important',
              backgroundColor: '#ffffff !important',
              opacity: '1 !important'
            }}>
              <div style={{ fontSize: '12px !important', color: '#65676b !important', backgroundColor: '#ffffff !important' }}>
                Page {currentPage} of {totalPages} ({rhymes.length} rhymes total)
              </div>
              <div style={{ display: 'flex !important', gap: '5px !important', backgroundColor: '#ffffff !important' }}>
                <button
                  onClick={() => goToPage(1)}
                  disabled={currentPage === 1}
                  className="btn btn-outline-secondary btn-black-text"
                  style={{ 
                    fontSize: '11px !important', 
                    padding: '3px 6px !important',
                    minHeight: 'auto !important',
                    backgroundColor: '#ffffff !important'
                  }}
                >
                  ⏮️
                </button>
                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="btn btn-outline-secondary btn-black-text"
                  style={{ 
                    fontSize: '11px !important', 
                    padding: '3px 6px !important',
                    minHeight: 'auto !important',
                    backgroundColor: '#ffffff !important'
                  }}
                >
                  ◀️
                </button>
                <span style={{ 
                  padding: '3px 8px !important', 
                  fontSize: '11px !important',
                  color: '#1877f2 !important',
                  fontWeight: 'bold !important',
                  backgroundColor: '#ffffff !important'
                }}>
                  {currentPage}
                </span>
                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="btn btn-outline-secondary btn-black-text"
                  style={{ 
                    fontSize: '11px !important', 
                    padding: '3px 6px !important',
                    minHeight: 'auto !important',
                    backgroundColor: '#ffffff !important'
                  }}
                >
                  ▶️
                </button>
                <button
                  onClick={() => goToPage(totalPages)}
                  disabled={currentPage === totalPages}
                  className="btn btn-outline-secondary btn-black-text"
                  style={{ 
                    fontSize: '11px !important', 
                    padding: '3px 6px !important',
                    minHeight: 'auto !important',
                    backgroundColor: '#ffffff !important'
                  }}
                >
                  ⏭️
                </button>
              </div>
            </div>
          )}

          {/* FOOTER SECTION - SOLID WHITE */}
          <div style={{ 
            padding: '10px 15px !important',
            borderTop: '1px solid #e9ecef !important',
            display: 'flex !important',
            justifyContent: 'space-between !important',
            alignItems: 'center !important',
            backgroundColor: '#ffffff !important',
            borderBottomLeftRadius: '8px !important',
            borderBottomRightRadius: '8px !important',
            opacity: '1 !important'
          }}>
            <div style={{ fontSize: '12px !important', color: '#65676b !important', backgroundColor: '#ffffff !important' }}>
              {!loadingRhymes && rhymes.length > 0 && (
                <span style={{ backgroundColor: '#ffffff !important' }}>Showing {currentRhymes.length} of {rhymes.length} rhymes</span>
              )}
            </div>
            <button
              onClick={() => {
                setShowRhymes(false);
                setCurrentPage(1);
                setIsExpanded(false);
                setIsActive(false);
              }}
              className="btn btn-secondary btn-black-text"
              style={{ fontSize: '12px !important', backgroundColor: '#ffffff !important' }}
            >
              ✕ Close
            </button>
          </div>
          </div>
        </>
      )}

      {/* Custom Section Modal */}
      {showCustomSection && (
        <>
          {/* Dark Backdrop */}
          <div 
            style={{
              position: 'fixed !important',
              top: '0 !important',
              left: '0 !important',
              right: '0 !important',
              bottom: '0 !important',
              backgroundColor: 'rgba(0,0,0,0.8) !important',
              zIndex: '999999 !important',
              pointerEvents: 'auto !important'
            }}
            onClick={() => {
              setShowCustomSection(false);
              setCustomSectionName('');
            }}
          />
          
          {/* Custom Section Modal Container */}
          <div 
            style={{
              position: 'fixed !important',
              top: '50% !important',
              left: '50% !important',
              transform: 'translate(-50%, -50%) !important',
              width: '400px !important',
              backgroundColor: '#ffffff !important',
              border: '10px solid #ffffff !important',
              borderRadius: '12px !important',
              zIndex: '1000000 !important',
              pointerEvents: 'auto !important',
              boxShadow: '0 0 0 10px #ffffff, inset 0 0 0 10px #ffffff !important',
              opacity: '1 !important',
              display: 'flex !important',
              flexDirection: 'column !important',
              backdropFilter: 'none !important',
              WebkitBackdropFilter: 'none !important',
              outline: '3px solid #1877f2 !important',
              outlineOffset: '5px !important'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ 
              padding: '15px !important',
              borderBottom: '1px solid #e9ecef !important',
              backgroundColor: '#ffffff !important',
              borderTopLeftRadius: '8px !important',
              borderTopRightRadius: '8px !important',
              opacity: '1 !important'
            }}>
              <h4 style={{ 
                margin: '0 !important', 
                color: '#1877f2 !important',
                fontSize: '16px !important',
                backgroundColor: '#ffffff !important'
              }}>
                ➕ Add Custom Section
              </h4>
              <p style={{ 
                margin: '5px 0 0 0 !important', 
                fontSize: '12px !important', 
                color: '#65676b !important',
                backgroundColor: '#ffffff !important'
              }}>
                Enter a name for your new section (e.g., Verse, Chorus, Bridge)
              </p>
            </div>

            {/* Content */}
            <form onSubmit={handleCustomSectionSubmit}>
              <div style={{ 
                padding: '20px !important',
                backgroundColor: '#ffffff !important',
                opacity: '1 !important'
              }}>
                <input
                  type="text"
                  value={customSectionName}
                  onChange={(e) => setCustomSectionName(e.target.value)}
                  placeholder="Section name (e.g., Verse 1, Chorus, Bridge)"
                  autoFocus
                  style={{
                    width: '100% !important',
                    padding: '10px !important',
                    fontSize: '14px !important',
                    border: '2px solid #e9ecef !important',
                    borderRadius: '6px !important',
                    fontFamily: 'system-ui, -apple-system, sans-serif !important',
                    backgroundColor: '#ffffff !important',
                    outline: 'none !important'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#1877f2';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e9ecef';
                  }}
                />
              </div>

              {/* Footer */}
              <div style={{ 
                padding: '10px 15px !important',
                borderTop: '1px solid #e9ecef !important',
                display: 'flex !important',
                justifyContent: 'space-between !important',
                alignItems: 'center !important',
                backgroundColor: '#ffffff !important',
                borderBottomLeftRadius: '8px !important',
                borderBottomRightRadius: '8px !important',
                opacity: '1 !important'
              }}>
                <div style={{ fontSize: '12px !important', color: '#65676b !important', backgroundColor: '#ffffff !important' }}>
                  Section will be added at cursor position
                </div>
                <div style={{ display: 'flex !important', gap: '8px !important', backgroundColor: '#ffffff !important' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setShowCustomSection(false);
                      setCustomSectionName('');
                    }}
                    className="btn btn-secondary btn-black-text"
                    style={{ fontSize: '12px !important', backgroundColor: '#ffffff !important' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!customSectionName.trim()}
                    className="btn btn-primary btn-black-text"
                    style={{ 
                      fontSize: '12px !important', 
                      backgroundColor: customSectionName.trim() ? '#1877f2 !important' : '#f8f9fa !important',
                      color: customSectionName.trim() ? '#ffffff !important' : '#6c757d !important',
                      border: 'none !important'
                    }}
                  >
                    ➕ Add Section
                  </button>
                </div>
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  );
};

export default AIRhymingAssistant;