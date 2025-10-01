import React, { useState } from 'react';
import AIRhymingAssistant from './AIRhymingAssistant';

const SECTION_TYPES = [
  'Intro',
  'Verse 1',
  'Verse 2', 
  'Verse 3',
  'Pre-Chorus',
  'Chorus',
  'Bridge',
  'Outro',
  'Solo',
  'Interlude'
];

const SongSections = ({ sections, onSectionsChange }) => {
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const [showAddMenu, setShowAddMenu] = useState(null); // Track which add button is active

  const addSection = (sectionType, insertAfterIndex = -1) => {
    const newSection = {
      id: Date.now().toString(),
      type: sectionType,
      content: '',
      order: insertAfterIndex + 1
    };
    
    // Insert the new section at the specified position
    const newSections = [...sections];
    newSections.splice(insertAfterIndex + 1, 0, newSection);
    
    // Re-order all sections
    const reorderedSections = newSections.map((section, index) => ({
      ...section,
      order: index
    }));
    
    onSectionsChange(reorderedSections);
    // Close the add menu immediately
    setShowAddMenu(null);
  };

  const updateSectionContent = (sectionId, content) => {
    const updatedSections = sections.map(section =>
      section.id === sectionId ? { ...section, content } : section
    );
    onSectionsChange(updatedSections);
  };

  const updateSectionType = (sectionId, type) => {
    const updatedSections = sections.map(section =>
      section.id === sectionId ? { ...section, type } : section
    );
    onSectionsChange(updatedSections);
  };

  const deleteSection = (sectionId) => {
    const updatedSections = sections
      .filter(section => section.id !== sectionId)
      .map((section, index) => ({ ...section, order: index }));
    onSectionsChange(updatedSections);
  };

  const moveSection = (fromIndex, toIndex) => {
    const sortedSections = sections.sort((a, b) => a.order - b.order);
    const newSections = [...sortedSections];
    const [movedSection] = newSections.splice(fromIndex, 1);
    newSections.splice(toIndex, 0, movedSection);
    
    // Update order property
    const reorderedSections = newSections.map((section, index) => ({
      ...section,
      order: index
    }));
    
    onSectionsChange(reorderedSections);
  };

  const moveSectionUp = (sectionId) => {
    const sortedSections = sections.sort((a, b) => a.order - b.order);
    const currentIndex = sortedSections.findIndex(section => section.id === sectionId);
    
    if (currentIndex > 0) {
      moveSection(currentIndex, currentIndex - 1);
    }
  };

  const moveSectionDown = (sectionId) => {
    const sortedSections = sections.sort((a, b) => a.order - b.order);
    const currentIndex = sortedSections.findIndex(section => section.id === sectionId);
    
    if (currentIndex < sortedSections.length - 1) {
      moveSection(currentIndex, currentIndex + 1);
    }
  };

  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    setDragOverIndex(null);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
    
    if (draggedIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDragEnter = (e, index) => {
    e.preventDefault();
    if (draggedIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    // Only clear drag over if we're leaving the container
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setDragOverIndex(null);
    }
  };

  const handleDrop = (e, dropIndex) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (draggedIndex !== null && draggedIndex !== dropIndex) {
      moveSection(draggedIndex, dropIndex);
    }
    
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  // Component for inline add section button
  const AddSectionButton = ({ afterIndex, isCompact = false }) => {
    const isActive = showAddMenu === afterIndex;
    
    if (isCompact && !isActive) {
      // Show a minimal plus icon between sections
      return (
        <div style={{ 
          textAlign: 'center', 
          margin: '5px 0',
          position: 'relative'
        }}>
          <button
            onClick={() => setShowAddMenu(afterIndex)}
            style={{
              background: 'transparent',
              border: '1px dashed #dadde1',
              borderRadius: '50%',
              width: '30px',
              height: '30px',
              fontSize: '1rem',
              color: '#65676b',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.borderColor = '#1877f2';
              e.target.style.color = '#1877f2';
            }}
            onMouseLeave={(e) => {
              e.target.style.borderColor = '#dadde1';
              e.target.style.color = '#65676b';
            }}
          >
            +
          </button>
          
          {isActive && (
            <div style={{
              position: 'absolute',
              top: '100%',
              left: '50%',
              transform: 'translateX(-50%)',
              marginTop: '5px',
              backgroundColor: 'white',
              border: '1px solid #dadde1',
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              zIndex: 10,
              minWidth: '200px'
            }}>
              <div style={{ padding: '10px' }}>
                <p style={{ margin: '0 0 8px 0', fontSize: '0.75rem', fontWeight: 'bold', color: '#65676b' }}>
                  Choose Section Type:
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
                  {SECTION_TYPES.map(type => (
                    <button
                      key={type}
                      onClick={() => addSection(type, afterIndex)}
                      className="btn btn-secondary btn-small"
                      style={{
                        fontSize: '0.6875rem',
                        padding: '4px 8px'
                      }}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }
    
    return (
      <div style={{ 
        textAlign: 'center', 
        margin: '10px 0',
        position: 'relative'
      }}>
        <button
          onClick={() => setShowAddMenu(isActive ? null : afterIndex)}
          className={`btn ${isActive ? 'btn-primary' : 'btn-secondary'}`}
          style={{
            border: '2px dashed #dadde1',
            borderRadius: '20px',
            fontSize: '0.875rem',
            fontWeight: '600'
          }}
        >
          {isActive ? '✕ Cancel' : '+ Add Section'}
        </button>
        
        {isActive && (
          <div style={{
            position: 'absolute',
            top: '100%',
            left: '50%',
            transform: 'translateX(-50%)',
            marginTop: '5px',
            backgroundColor: 'white',
            border: '1px solid #ddd',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: 10,
            minWidth: '200px'
          }}>
            <div style={{ padding: '10px' }}>
              <p style={{ margin: '0 0 8px 0', fontSize: '12px', fontWeight: 'bold', color: '#6c757d' }}>
                Choose Section Type:
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
                {SECTION_TYPES.map(type => (
                  <button
                    key={type}
                    onClick={() => addSection(type, afterIndex)}
                    className="btn btn-secondary btn-small"
                    style={{
                      fontSize: '0.6875rem',
                      padding: '4px 8px'
                    }}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      <h3 style={{ marginBottom: '10px', color: '#2c3e50' }}>Song Sections</h3>
      <p style={{ 
        fontSize: '12px', 
        color: '#6c757d', 
        marginBottom: '20px',
        fontStyle: 'italic' 
      }}>
        💡 Tip: Use ↑↓ arrows or drag ⋮⋮ to reorder sections
      </p>

      {sections.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 20px' }}>
          <p style={{ fontStyle: 'italic', color: '#6c757d', marginBottom: '20px' }}>
            Start building your song structure
          </p>
          <AddSectionButton afterIndex={-1} />
        </div>
      ) : (
        <div>
          {/* Add section button at the top */}
          <AddSectionButton afterIndex={-1} />
          
          {sections
            .sort((a, b) => a.order - b.order)
            .map((section, index) => (
              <div key={section.id}>
                <div
                  draggable="true"
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDragEnter={(e) => handleDragEnter(e, index)}
                  onDragLeave={(e) => handleDragLeave(e)}
                  onDrop={(e) => handleDrop(e, index)}
                  onDragEnd={handleDragEnd}
                  style={{
                    border: `2px solid ${
                      dragOverIndex === index && draggedIndex !== index 
                        ? '#007bff' 
                        : draggedIndex === index 
                          ? '#28a745' 
                          : '#e9ecef'
                    }`,
                    borderRadius: '8px',
                    marginBottom: '4px',
                    backgroundColor: draggedIndex === index ? '#f8f9fa' : '#fff',
                    boxShadow: dragOverIndex === index && draggedIndex !== index
                      ? '0 4px 12px rgba(0,123,255,0.3)' 
                      : draggedIndex === index
                        ? '0 4px 12px rgba(40,167,69,0.3)'
                        : '0 1px 3px rgba(0,0,0,0.1)',
                    overflow: 'hidden',
                    opacity: draggedIndex === index ? 0.7 : 1,
                    transform: dragOverIndex === index && draggedIndex !== index ? 'scale(1.02)' : 'scale(1)',
                    transition: 'all 0.2s ease',
                    cursor: 'grab'
                  }}
                >
                  {/* Simplified Section Header */}
                  <div style={{
                    backgroundColor: '#f8f9fa',
                    padding: '8px 15px',
                    borderBottom: '1px solid #e9ecef',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'grab'
                  }}
                  onMouseDown={(e) => e.currentTarget.parentElement.style.cursor = 'grabbing'}
                  onMouseUp={(e) => e.currentTarget.parentElement.style.cursor = 'grab'}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span 
                        style={{ 
                          fontSize: '14px', 
                          color: '#6c757d',
                          cursor: 'grab',
                          padding: '2px',
                          userSelect: 'none'
                        }}
                        title="Drag to reorder sections"
                      >
                        ⋮⋮
                      </span>
                      <select
                        value={section.type}
                        onChange={(e) => updateSectionType(section.id, e.target.value)}
                        onMouseDown={(e) => e.stopPropagation()}
                        style={{
                          padding: '2px 6px',
                          borderRadius: '3px',
                          border: '1px solid #ced4da',
                          fontSize: '13px',
                          fontWeight: '600',
                          color: '#2c3e50',
                          backgroundColor: 'white',
                          cursor: 'pointer'
                        }}
                      >
                        {SECTION_TYPES.map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                      <span style={{ fontSize: '11px', color: '#6c757d', marginLeft: '8px' }}>
                        Order: {index + 1}
                      </span>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {/* Move Up Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          moveSectionUp(section.id);
                        }}
                        onMouseDown={(e) => e.stopPropagation()}
                        disabled={index === 0}
                        className={`btn btn-small btn-black-text ${index === 0 ? 'btn-secondary' : 'btn-success'}`}
                        style={{
                          padding: '2px 6px',
                          fontSize: '0.75rem',
                          minHeight: '24px'
                        }}
                        title={index === 0 ? 'Already at top' : 'Move section up'}
                      >
                        ↑ Up
                      </button>
                      
                      {/* Move Down Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          moveSectionDown(section.id);
                        }}
                        onMouseDown={(e) => e.stopPropagation()}
                        disabled={index === sections.length - 1}
                        className={`btn btn-small btn-black-text ${index === sections.length - 1 ? 'btn-secondary' : 'btn-success'}`}
                        style={{
                          padding: '2px 6px',
                          fontSize: '0.75rem',
                          minHeight: '24px'
                        }}
                        title={index === sections.length - 1 ? 'Already at bottom' : 'Move section down'}
                      >
                        ↓ Down
                      </button>
                      
                      {/* Delete Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteSection(section.id);
                        }}
                        onMouseDown={(e) => e.stopPropagation()}
                        className="btn btn-danger btn-small btn-black-text"
                        style={{
                          padding: '2px 6px',
                          fontSize: '0.75rem',
                          minHeight: '24px',
                          marginLeft: '4px'
                        }}
                        title="Delete section"
                      >
                        ✕ Delete
                      </button>
                    </div>
                  </div>

                  {/* Section Content */}
                  <div style={{ padding: '12px 15px' }}>
                    <AIRhymingAssistant
                      text={section.content}
                      onTextChange={(content) => updateSectionContent(section.id, content)}
                      placeholder={`Enter lyrics for ${section.type}... Select any word and click 'Find Rhymes' for AI suggestions!`}
                      rows={4}
                      style={{ marginBottom: 0 }}
                    />
                  </div>
                </div>
                
                {/* Add section button after each section - compact version */}
                <AddSectionButton afterIndex={index} isCompact={true} />
              </div>
            ))}
        </div>
      )}

      {/* Section Summary */}
      {sections.length > 0 && (
        <div style={{
          marginTop: '25px',
          padding: '12px 15px',
          backgroundColor: '#f8f9fa',
          borderRadius: '6px',
          border: '1px solid #e9ecef'
        }}>
          <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#2c3e50' }}>Song Structure:</h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {sections
              .sort((a, b) => a.order - b.order)
              .map((section, index) => (
                <span
                  key={section.id}
                  style={{
                    backgroundColor: '#6f42c1',
                    color: 'white',
                    padding: '3px 8px',
                    borderRadius: '10px',
                    fontSize: '11px',
                    fontWeight: '500'
                  }}
                >
                  {section.type}
                </span>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SongSections;