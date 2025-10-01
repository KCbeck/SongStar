import React, { useState } from 'react';

const SongExporter = ({ title, sections, lyrics, editMode, author, coAuthor, publisher, publisherLogo, recordings = [] }) => {
  const [showPreview, setShowPreview] = useState(false);

  // Combine sections into a formatted song text
  const generateSongText = () => {
    const songTitle = title || 'Untitled Song';
    let songText = `${songTitle}\n`;
    songText += '='.repeat(songTitle.length) + '\n';
    
    // Add author information
    if (author || coAuthor) {
      songText += '\n';
      if (author && coAuthor) {
        songText += `Written by: ${author} & ${coAuthor}\n`;
      } else if (author) {
        songText += `Written by: ${author}\n`;
      } else if (coAuthor) {
        songText += `Written by: ${coAuthor}\n`;
      }
    }
    
    // Add publisher information
    if (publisher) {
      if (!author && !coAuthor) {
        songText += '\n';
      }
      songText += `Published by: ${publisher}\n`;
    }
    
    songText += '\n';
    
    if (editMode === 'sections' && sections && sections.length > 0) {
      // Use sections mode
      const sortedSections = sections.sort((a, b) => a.order - b.order);
      
      sortedSections.forEach((section, index) => {
        if (section.content.trim()) {
          songText += `[${section.type}]\n`;
          songText += section.content.trim() + '\n';
          if (index < sortedSections.length - 1) {
            songText += '\n';
          }
        }
      });
      
      return songText;
    } else {
      // Use traditional lyrics mode
      songText += lyrics || '';
      return songText;
    }
  };

  // Print the song
  const handlePrint = () => {
    const songTitle = title || 'Untitled Song';
    const printWindow = window.open('', '_blank');
    
    if (!printWindow) {
      alert('Pop-up blocked! Please allow pop-ups for this site to enable printing.');
      return;
    }
    
    // Escape HTML content to prevent issues
    const escapeHtml = (text) => {
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    };
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Print: ${escapeHtml(songTitle)}</title>
          <style>
            body {
              font-family: 'Times New Roman', serif;
              font-size: 12pt;
              line-height: 1.6;
              margin: 1in;
              color: #2c3e50;
              background: white;
            }
            h1 {
              font-size: 18pt;
              margin-bottom: 0.5em;
              text-align: center;
              border-bottom: 2px solid #2c3e50;
              padding-bottom: 0.5em;
            }
            .section-title {
              font-weight: bold;
              font-size: 11pt;
              margin: 1.5em 0 0.5em 0;
              color: #2c3e50;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .section-content {
              margin-bottom: 1.5em;
              padding-left: 0.5em;
              white-space: pre-wrap;
            }
            .lyrics {
              white-space: pre-wrap;
              margin-top: 1em;
            }
            @media print {
              body { margin: 0.5in; }
              .no-print { display: none !important; }
            }
          </style>
        </head>
        <body>
          ${publisherLogo ? `
            <div style="text-align: center; margin-bottom: 1.5em;">
              <img src="${publisherLogo}" alt="Publisher Logo" style="max-width: 200px; max-height: 60px; object-fit: contain;">
            </div>
          ` : ''}
          <h1>${escapeHtml(songTitle)}</h1>
          ${(author || coAuthor || publisher) ? `
            <div style="text-align: center; margin-bottom: 2em; font-style: italic; font-size: 14pt;">
              ${(author || coAuthor) ? `Written by: ${escapeHtml(author || '')}${author && coAuthor ? ' & ' : ''}${escapeHtml(coAuthor || '')}<br>` : ''}
              ${publisher ? `Published by: ${escapeHtml(publisher)}` : ''}
            </div>
          ` : ''}
          ${editMode === 'sections' && sections && sections.length > 0 
            ? sections
                .sort((a, b) => a.order - b.order)
                .filter(section => section.content.trim())
                .map(section => `
                  <div class="section-title">[${escapeHtml(section.type)}]</div>
                  <div class="section-content">${escapeHtml(section.content.trim())}</div>
                `).join('')
            : `<div class="lyrics">${escapeHtml(lyrics || '')}</div>`
          }
          <script>
            setTimeout(function() {
              window.print();
              setTimeout(function() {
                window.close();
              }, 1000);
            }, 500);
          </script>
        </body>
      </html>
    `);
    
    printWindow.document.close();
  };

  // Download as text file
  const handleDownload = () => {
    try {
      const songText = generateSongText();
      if (!songText || songText.trim() === '') {
        alert('No content to download. Please add a title and some lyrics or sections.');
        return;
      }
      
      const blob = new Blob([songText], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      
      const fileName = (title || 'untitled_song').replace(/[^a-z0-9\s]/gi, '_').toLowerCase().replace(/\s+/g, '_');
      const link = document.createElement('a');
      link.href = url;
      link.download = `${fileName}.txt`;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      // Show success message
      setTimeout(() => {
        alert(`Successfully downloaded: ${fileName}.txt`);
      }, 100);
    } catch (error) {
      console.error('Download failed:', error);
      alert('Download failed. Please try again.');
    }
  };

    // Download complete song folder - downloads text file and each audio recording separately
  const handleFolderDownload = async () => {
    try {
      const songText = generateSongText();
      if (!songText || songText.trim() === '') {
        alert('No content to download. Please add a title and some lyrics or sections.');
        return;
      }
      
      const folderName = (title || 'untitled_song').replace(/[^a-z0-9\s]/gi, '_').toLowerCase().replace(/\s+/g, '_');
      
      // First download the song text file
      const textBlob = new Blob([songText], { type: 'text/plain;charset=utf-8' });
      const textUrl = URL.createObjectURL(textBlob);
      
      const textLink = document.createElement('a');
      textLink.href = textUrl;
      textLink.download = `${folderName}.txt`;
      textLink.style.display = 'none';
      document.body.appendChild(textLink);
      textLink.click();
      document.body.removeChild(textLink);
      URL.revokeObjectURL(textUrl);
      
      // Then download each audio recording
      if (recordings && recordings.length > 0) {
        // Small delay between downloads
        await new Promise(resolve => setTimeout(resolve, 500));
        
        for (let index = 0; index < recordings.length; index++) {
          const recording = recordings[index];
          try {
            // Convert base64 to blob
            const base64Data = recording.data.split(',')[1]; // Remove data:audio/wav;base64, prefix
            const binaryData = atob(base64Data);
            const uint8Array = new Uint8Array(binaryData.length);
            
            for (let i = 0; i < binaryData.length; i++) {
              uint8Array[i] = binaryData.charCodeAt(i);
            }
            
            const audioBlob = new Blob([uint8Array], { type: 'audio/wav' });
            const audioUrl = URL.createObjectURL(audioBlob);
            
            const fileName = `${folderName}_${recording.name || `recording_${index + 1}`}.wav`;
            const audioLink = document.createElement('a');
            audioLink.href = audioUrl;
            audioLink.download = fileName;
            audioLink.style.display = 'none';
            document.body.appendChild(audioLink);
            
            // Add small delay between each download
            await new Promise(resolve => setTimeout(resolve, 200));
            audioLink.click();
            document.body.removeChild(audioLink);
            URL.revokeObjectURL(audioUrl);
          } catch (recordingError) {
            console.error(`Failed to download recording ${index + 1}:`, recordingError);
          }
        }
        
        alert(`Downloaded ${recordings.length + 1} files:\n- ${folderName}.txt\n- ${recordings.length} audio recording(s)\n\nAll files have been saved to your Downloads folder.`);
      } else {
        alert(`Downloaded: ${folderName}.txt\n\nFile has been saved to your Downloads folder.`);
      }
    } catch (error) {
      console.error('Folder download failed:', error);
      alert('Download failed. Please try again.');
    }
  };

  // Copy to clipboard
  const handleCopyToClipboard = async () => {
    try {
      const songText = generateSongText();
      if (!songText || songText.trim() === '') {
        alert('No content to copy. Please add a title and some lyrics or sections.');
        return;
      }
      
      if (navigator.clipboard && window.isSecureContext) {
        // Modern approach for secure contexts (HTTPS)
        await navigator.clipboard.writeText(songText);
        alert('Song copied to clipboard successfully!');
      } else {
        // Fallback for older browsers or non-secure contexts
        const textArea = document.createElement('textarea');
        textArea.value = songText;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        
        if (successful) {
          alert('Song copied to clipboard successfully!');
        } else {
          alert('Failed to copy to clipboard. Please try selecting and copying the text manually.');
        }
      }
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
      alert('Failed to copy to clipboard. Please try again or copy the text manually.');
    }
  };

  // Always show the export section for debugging
  const hasContent = title && title.trim() && (
    editMode === 'sections' 
      ? sections && sections.some(section => section.content.trim())
      : lyrics && lyrics.trim()
  );

  return (
    <div style={{ 
      marginTop: '20px', 
      padding: '15px', 
      backgroundColor: '#f8f9fa', 
      borderRadius: '8px',
      border: '1px solid #e9ecef'
    }}>
      <h4 style={{ margin: '0 0 15px 0', color: '#2c3e50', fontSize: '16px' }}>
        📄 Export & Print
      </h4>
      
      {!hasContent && (
        <div style={{
          padding: '10px',
          backgroundColor: '#fff3cd',
          border: '1px solid #ffeaa7',
          borderRadius: '4px',
          marginBottom: '15px',
          fontSize: '14px',
          color: '#856404'
        }}>
          💡 Add a title and some content to enable export options
        </div>
      )}
      
      <div style={{ display: 'flex', gap: '10px', marginBottom: '15px', flexWrap: 'wrap' }}>
        <button
          onClick={hasContent ? handlePrint : () => alert('Please add a title and content first')}
          className={`btn btn-black-text ${hasContent ? 'btn-success' : 'btn-secondary'}`}
          disabled={!hasContent}
        >
          🖨️ Print Song
        </button>
        
        <button
          onClick={hasContent ? handleDownload : () => alert('Please add a title and content first')}
          className={`btn btn-black-text ${hasContent ? 'btn-primary' : 'btn-secondary'}`}
          disabled={!hasContent}
        >
          💾 Download as Text
        </button>
        
        <button
          onClick={hasContent ? handleFolderDownload : () => alert('Please add a title and content first')}
          className="btn btn-secondary btn-black-text"
          disabled={!hasContent}
        >
          📁 Download All Files {recordings && recordings.length > 0 && `(${recordings.length + 1} files)`}
        </button>
        
        <button
          onClick={hasContent ? handleCopyToClipboard : () => alert('Please add a title and content first')}
          className="btn btn-secondary btn-black-text"
          disabled={!hasContent}
        >
          📋 Copy to Clipboard
        </button>
        
        <button
          onClick={() => hasContent ? setShowPreview(!showPreview) : alert('Please add a title and content first')}
          className={`btn btn-black-text ${showPreview ? 'btn-danger' : 'btn-secondary'}`}
          disabled={!hasContent}
        >
          {showPreview ? '✕ Hide Preview' : '👁️ Preview'}
        </button>
      </div>

      {showPreview && (
        <div style={{
          backgroundColor: 'white',
          border: '1px solid #dee2e6',
          borderRadius: '5px',
          padding: '20px',
          fontFamily: 'Times New Roman, serif',
          fontSize: '14px',
          lineHeight: '1.6',
          maxHeight: '400px',
          overflowY: 'auto'
        }}>
          {publisherLogo && (
            <div style={{
              textAlign: 'center',
              marginBottom: '15px'
            }}>
              <img
                src={publisherLogo}
                alt="Publisher Logo"
                style={{
                  maxWidth: '150px',
                  maxHeight: '50px',
                  objectFit: 'contain'
                }}
              />
            </div>
          )}
          
          <h3 style={{ 
            textAlign: 'center', 
            borderBottom: '2px solid #2c3e50', 
            paddingBottom: '10px',
            marginBottom: '10px'
          }}>
            {title || 'Untitled Song'}
          </h3>
          
          {(author || coAuthor || publisher) && (
            <div style={{
              textAlign: 'center',
              marginBottom: '20px',
              fontStyle: 'italic',
              fontSize: '14px',
              color: '#6c757d'
            }}>
              {(author || coAuthor) && (
                <div>Written by: {author || ''}{author && coAuthor ? ' & ' : ''}{coAuthor || ''}</div>
              )}
              {publisher && (
                <div>Published by: {publisher}</div>
              )}
            </div>
          )}
          
          {editMode === 'sections' && sections && sections.length > 0 ? (
            sections
              .sort((a, b) => a.order - b.order)
              .filter(section => section.content.trim())
              .map((section, index) => (
                <div key={section.id} style={{ marginBottom: '20px' }}>
                  <div style={{ 
                    fontWeight: 'bold', 
                    textTransform: 'uppercase',
                    fontSize: '12px',
                    letterSpacing: '0.5px',
                    color: '#2c3e50',
                    marginBottom: '8px'
                  }}>
                    [{section.type}]
                  </div>
                  <div style={{ 
                    whiteSpace: 'pre-wrap',
                    paddingLeft: '10px'
                  }}>
                    {section.content.trim()}
                  </div>
                </div>
              ))
          ) : (
            <div style={{ whiteSpace: 'pre-wrap' }}>
              {lyrics || ''}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SongExporter;