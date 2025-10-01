import React, { useState, useRef } from 'react';

const AudioRecorder = ({ songTitle, onRecordingComplete }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordings, setRecordings] = useState([]);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      
      const chunks = [];
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };
      
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/wav' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64Audio = reader.result;
          const timestamp = new Date().toISOString();
          const recordingName = `${songTitle || 'Recording'}_${Date.now()}`;
          
          const newRecording = {
            id: Date.now().toString(),
            name: recordingName,
            data: base64Audio,
            timestamp,
            duration: recordingTime
          };
          
          setRecordings(prev => [...prev, newRecording]);
          
          if (onRecordingComplete) {
            onRecordingComplete(newRecording);
          }
        };
        reader.readAsDataURL(blob);
      };
      
      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      
      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
      
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Could not access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    setIsRecording(false);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const deleteRecording = (recordingId) => {
    setRecordings(prev => prev.filter(rec => rec.id !== recordingId));
  };

  return (
    <div className="audio-recorder section-bg" style={{ 
      border: '1px solid #dadde1', 
      borderRadius: '8px', 
      padding: '16px', 
      margin: '16px 0',
      backgroundColor: '#f0f2f5' 
    }}>
      <h3 style={{ color: '#1c1e21', marginBottom: '12px', fontSize: '1.125rem', fontWeight: '600' }}>
        Audio Recordings for: {songTitle || 'Current Song'}
      </h3>
      
      <div style={{ marginBottom: '20px' }}>
        <button 
          onClick={isRecording ? stopRecording : startRecording}
          className={`btn btn-black-text ${isRecording ? 'btn-danger' : 'btn-success'}`}
        >
          {isRecording ? '⏹️ Stop Recording' : '🎤 Start Recording'}
        </button>
        
        {isRecording && (
          <span style={{ marginLeft: '12px', fontSize: '0.875rem', color: '#e41e3f', fontWeight: '500' }}>
            🔴 Recording: {formatTime(recordingTime)}
          </span>
        )}
      </div>

      {recordings.length > 0 && (
        <div className="section-bg" style={{ backgroundColor: '#ffffff', padding: '12px', borderRadius: '6px', border: '1px solid #dadde1' }}>
          <h4 style={{ color: '#1c1e21', marginBottom: '8px', fontSize: '1rem', fontWeight: '600' }}>Recordings ({recordings.length}):</h4>
          {recordings.map(recording => (
            <div key={recording.id} style={{ 
              border: '1px solid #dadde1', 
              borderRadius: '6px', 
              padding: '8px', 
              margin: '8px 0',
              backgroundColor: '#f0f2f5'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong>{recording.name}</strong>
                  <div style={{ fontSize: '12px', color: '#6c757d' }}>
                    {new Date(recording.timestamp).toLocaleString()} • {formatTime(recording.duration)}
                  </div>
                </div>
                <button 
                  onClick={() => deleteRecording(recording.id)}
                  className="btn btn-danger btn-small"
                >
                  🗑️ Delete
                </button>
              </div>
              <audio 
                controls 
                src={recording.data} 
                style={{ width: '100%', marginTop: '10px' }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AudioRecorder;