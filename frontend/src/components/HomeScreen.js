import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './HomeScreen.css';

const HomeScreen = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isWindows, setIsWindows] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchApplications();
    checkPlatform();
  }, []);

  const checkPlatform = async () => {
    try {
      const response = await axios.get('/api/health');
      setIsWindows(response.data.platform === 'win32');
    } catch (err) {
      console.error('Error checking platform:', err);
    }
  };

  const fetchApplications = async () => {
    try {
      const response = await axios.get('/api/applications');
      setApplications(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load applications');
      setLoading(false);
    }
  };

  const handleAppClick = async (app) => {
    try {
      // Navigate to loading screen
      navigate(`/Launcher/loading/${app.id}`);
      
      // Launch the application
      await axios.post(`/api/launch/${app.id}`);
    } catch (err) {
      alert(`Failed to launch ${app.name}: ${err.response?.data?.error || err.message}`);
      navigate('/Launcher');
    }
  };

  const getIconEmoji = (iconType) => {
    const icons = {
      chrome: '🌐',
      youtube: '📺',
      notepad: '📝',
      calculator: '🔢',
      paint: '🎨',
      music: '🎵',
      video: '🎬',
      game: '🎮',
      folder: '📁',
      settings: '⚙️',
      app: '📱'
    };
    return icons[iconType] || icons.app;
  };

  if (loading) {
    return (
      <div className="home-screen">
        <div className="loading-message">Loading applications...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="home-screen">
        <div className="error-message">{error}</div>
      </div>
    );
  }

  return (
    <div className="home-screen">
      <div className="header">
        <h1 className="title">App Launcher</h1>
        {isWindows && (
          <button 
            className="settings-btn"
            onClick={() => navigate('/Launcher/settings')}
          >
            ⚙️
          </button>
        )}
      </div>

      <div className="apps-grid">
        {applications.map((app) => (
          <div
            key={app.id}
            className="app-card"
            onClick={() => handleAppClick(app)}
          >
            <div className="app-icon">
              {getIconEmoji(app.icon)}
            </div>
            <div className="app-name">{app.name}</div>
          </div>
        ))}
      </div>

      {applications.length === 0 && (
        <div className="empty-state">
          <p>No applications configured</p>
          {isWindows && (
            <button 
              className="add-btn"
              onClick={() => navigate('/Launcher/settings')}
            >
              Add Application
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default HomeScreen;
