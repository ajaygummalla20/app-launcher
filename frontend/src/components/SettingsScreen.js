import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './SettingsScreen.css';

const SettingsScreen = () => {
  const [applications, setApplications] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newApp, setNewApp] = useState({
    name: '',
    path: '',
    parameter: '',
    icon: 'app'
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const response = await axios.get('/api/applications');
      setApplications(response.data);
    } catch (err) {
      alert('Failed to load applications');
    }
  };

  const handleFileSelect = () => {
    // Create a file input element
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.exe,.app';
    
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        // On Windows, we get the full path (in some cases)
        // Otherwise, we'll need to manually input
        const fileName = file.name;
        const appName = fileName.replace(/\.[^/.]+$/, ''); // Remove extension
        
        setNewApp({
          ...newApp,
          name: appName,
          path: file.path || '' // This might not work in all browsers
        });
        
        if (!file.path) {
          alert('Please manually enter the full path to the application');
        }
      }
    };
    
    input.click();
  };

  const handleAddApplication = async () => {
    if (!newApp.name || !newApp.path) {
      alert('Please provide both name and path');
      return;
    }

    try {
      await axios.post('/api/applications', newApp);
      setNewApp({ name: '', path: '', parameter: '', icon: 'app' });
      setShowAddForm(false);
      fetchApplications();
    } catch (err) {
      alert('Failed to add application: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleRemoveApplication = async (id) => {
    if (window.confirm('Are you sure you want to remove this application?')) {
      try {
        await axios.delete(`/api/applications/${id}`);
        fetchApplications();
      } catch (err) {
        alert('Failed to remove application');
      }
    }
  };

  const iconOptions = [
    { value: 'app', label: '📱 App' },
    { value: 'chrome', label: '🌐 Chrome' },
    { value: 'youtube', label: '📺 YouTube' },
    { value: 'notepad', label: '📝 Notepad' },
    { value: 'calculator', label: '🔢 Calculator' },
    { value: 'paint', label: '🎨 Paint' },
    { value: 'music', label: '🎵 Music' },
    { value: 'video', label: '🎬 Video' },
    { value: 'game', label: '🎮 Game' },
    { value: 'folder', label: '📁 Folder' },
    { value: 'settings', label: '⚙️ Settings' }
  ];

  return (
    <div className="settings-screen">
      <div className="settings-header">
        <button className="back-button" onClick={() => navigate('/Launcher')}>
          🏠 Home
        </button>
        <h1 className="settings-title">Settings</h1>
      </div>

      <div className="settings-content">
        <div className="add-section">
          {!showAddForm ? (
            <button 
              className="add-app-btn"
              onClick={() => setShowAddForm(true)}
            >
              ➕ Add Application
            </button>
          ) : (
            <div className="add-form">
              <h3>Add New Application</h3>
              
              <div className="form-group">
                <label>Application Name:</label>
                <input
                  type="text"
                  value={newApp.name}
                  onChange={(e) => setNewApp({ ...newApp, name: e.target.value })}
                  placeholder="e.g., Google Chrome"
                />
              </div>

              <div className="form-group">
                <label>Application Path:</label>
                <div className="path-input-group">
                  <input
                    type="text"
                    value={newApp.path}
                    onChange={(e) => setNewApp({ ...newApp, path: e.target.value })}
                    placeholder="C:\Program Files\App\app.exe"
                  />
                  <button onClick={handleFileSelect} className="browse-btn">
                    Browse
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label>Parameters (optional):</label>
                <input
                  type="text"
                  value={newApp.parameter}
                  onChange={(e) => setNewApp({ ...newApp, parameter: e.target.value })}
                  placeholder="e.g., google.com"
                />
              </div>

              <div className="form-group">
                <label>Icon:</label>
                <select
                  value={newApp.icon}
                  onChange={(e) => setNewApp({ ...newApp, icon: e.target.value })}
                >
                  {iconOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-actions">
                <button onClick={handleAddApplication} className="save-btn">
                  Save
                </button>
                <button 
                  onClick={() => {
                    setShowAddForm(false);
                    setNewApp({ name: '', path: '', parameter: '', icon: 'app' });
                  }} 
                  className="cancel-btn"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="apps-list">
          <h3>Configured Applications</h3>
          {applications.length === 0 ? (
            <p className="no-apps">No applications configured yet</p>
          ) : (
            <div className="apps-table">
              {applications.map((app) => (
                <div key={app.id} className="app-row">
                  <div className="app-info">
                    <span className="app-icon-small">{getIconEmoji(app.icon)}</span>
                    <div className="app-details">
                      <strong>{app.name}</strong>
                      <small>{app.path}</small>
                      {app.parameter && <small className="param">Param: {app.parameter}</small>}
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemoveApplication(app.id)}
                    className="remove-btn"
                  >
                    🗑️ Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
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

export default SettingsScreen;
