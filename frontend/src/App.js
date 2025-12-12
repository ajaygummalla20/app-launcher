import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import HomeScreen from './components/HomeScreen';
import SettingsScreen from './components/SettingsScreen';
import LoadingScreen from './components/LoadingScreen';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/Launcher" element={<HomeScreen />} />
          <Route path="/Launcher/settings" element={<SettingsScreen />} />
          <Route path="/Launcher/loading/:id" element={<LoadingScreen />} />
          <Route path="*" element={<Navigate to="/Launcher" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
