import React, { useState, useRef } from 'react';

const ImageUpload = ({ currentImage, onImageChange, label = "Upload Image" }) => {
  const [preview, setPreview] = useState(currentImage || null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  // Convert file to base64
  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
    });
  };

  // Handle file selection
  const handleFileSelect = async (file) => {
    if (file && file.type.startsWith('image/')) {
      // Check file size (limit to 2MB)
      if (file.size > 2 * 1024 * 1024) {
        alert('Image size must be less than 2MB');
        return;
      }

      try {
        const base64Data = await fileToBase64(file);
        setPreview(base64Data);
        onImageChange(base64Data);
      } catch (error) {
        console.error('Error converting image:', error);
        alert('Error processing image. Please try again.');
      }
    } else {
      alert('Please select a valid image file (JPG, PNG, GIF)');
    }
  };

  // Handle file input change
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  // Handle drag and drop
  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  // Remove image
  const handleRemoveImage = () => {
    setPreview(null);
    onImageChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Click to upload
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div style={{ marginBottom: '15px' }}>
      <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#495057' }}>
        {label}:
      </label>
      
      {preview ? (
        // Show uploaded image
        <div style={{
          border: '2px solid #e9ecef',
          borderRadius: '8px',
          padding: '8px',
          backgroundColor: '#f8f9fa',
          textAlign: 'center'
        }}>
          <img
            src={preview}
            alt="Publisher logo"
            style={{
              maxWidth: '80px',
              maxHeight: '40px',
              objectFit: 'contain',
              borderRadius: '4px',
              marginBottom: '6px'
            }}
          />
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <button
              onClick={handleUploadClick}
              style={{
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                padding: '6px 12px',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            >
              Change Image
            </button>
            <button
              onClick={handleRemoveImage}
              style={{
                backgroundColor: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                padding: '6px 12px',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        // Upload area
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleUploadClick}
          style={{
            border: `2px dashed ${isDragging ? '#007bff' : '#dee2e6'}`,
            borderRadius: '6px',
            padding: '12px 8px',
            textAlign: 'center',
            backgroundColor: isDragging ? '#f0f8ff' : '#f8f9fa',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
        >
          <div style={{ fontSize: '16px', marginBottom: '4px' }}>
            📁
          </div>
          <p style={{ margin: '0 0 2px 0', fontWeight: '500', color: '#495057', fontSize: '12px' }}>
            Click or drag to upload logo
          </p>
          <p style={{ margin: '0', fontSize: '10px', color: '#6c757d' }}>
            JPG, PNG, GIF (Max 2MB)
          </p>
        </div>
      )}

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
    </div>
  );
};

export default ImageUpload;