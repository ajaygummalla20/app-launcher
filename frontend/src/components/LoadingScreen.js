import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import './LoadingScreen.css';

const LoadingScreen = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    // Handle back/home button
    const handleKeyPress = (e) => {
      if (e.key === 'Escape' || e.key === 'Home') {
        handleHome();
      }
    };

    window.addEventListener('keydown', handleKeyPress);

    return () => {
      window.removeEventListener('keydown', handleKeyPress);
    };
  }, [id]);

  const handleHome = async () => {
    try {
      // Kill the application
      await axios.post(`/api/kill/${id}`);
    } catch (err) {
      console.error('Error killing application:', err);
    }
    // Navigate back to home
    navigate('/Launcher');
  };

  return (
    <div className="loading-screen">
      <div className="loading-content">
        <div className="spinner"></div>
        <h2 className="loading-text">Launching Application...</h2>
        <p className="loading-subtext">Please wait</p>
        <button className="home-button" onClick={handleHome}>
          🏠 Home
        </button>
        <p className="hint-text">Press ESC or Home button to return</p>
      </div>
    </div>
  );
};

export default LoadingScreen;
