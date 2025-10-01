import React from 'react';

const Logo = ({ size = 'large' }) => {
  const dimensions = {
    small: { width: '24px', height: '24px', fontSize: '1rem' },
    medium: { width: '40px', height: '40px', fontSize: '1.75rem' },
    large: { width: '60px', height: '60px', fontSize: '3.5rem' }
  };

  const current = dimensions[size];

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: size === 'small' ? '8px' : '12px'
    }}>
      <svg 
        width={current.width} 
        height={current.height} 
        viewBox="0 0 100 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        style={{
          filter: 'drop-shadow(0 2px 4px rgba(37, 99, 235, 0.2))'
        }}
      >
        {/* Outer star - bright blue */}
        <path
          d="M50 8L61.8 35.2L92 35.2L68.1 52.8L79.9 80L50 62.4L20.1 80L31.9 52.8L8 35.2L38.2 35.2L50 8Z"
          fill="#2563eb"
          stroke="#1d4ed8"
          strokeWidth="1"
        />
        
        {/* Inner star - crisp white */}
        <path
          d="M50 20L57.6 40.4L80 40.4L62.2 52.8L69.8 73.2L50 60.8L30.2 73.2L37.8 52.8L20 40.4L42.4 40.4L50 20Z"
          fill="#FFFFFF"
          stroke="#f0f9ff"
          strokeWidth="0.5"
        />
        
        {/* Center accent - bright blue star */}
        <path
          d="M50 35L52.5 42.5L60 42.5L54.75 46.25L57.25 53.75L50 50L42.75 53.75L45.25 46.25L40 42.5L47.5 42.5L50 35Z"
          fill="#1d4ed8"
        />
      </svg>
      
      <h1 style={{
        fontSize: current.fontSize,
        fontWeight: '700',
        color: '#2563eb',
        margin: 0,
        fontFamily: 'Inter, sans-serif',
        letterSpacing: '-0.02em',
        textShadow: '0 2px 4px rgba(37, 99, 235, 0.1)'
      }}>
        SongStar
      </h1>
    </div>
  );
};

export default Logo;