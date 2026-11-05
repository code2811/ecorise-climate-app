import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import WasteSnap from './pages/WasteSnap';
import FloodSafe from './pages/FloodSafe';
import EcoBot from './pages/EcoBot';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [language, setLanguage] = useState('english');

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedLanguage = localStorage.getItem('language');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setLanguage(savedLanguage || 'english');
    }
  }, []);

  const handleLogin = (userData, lang) => {
    setUser(userData);
    setLanguage(lang);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('language');
    setUser(null);
  };

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    setLanguage(newLang);
    localStorage.setItem('language', newLang);
  };

  // Platform App (requires login)
  const PlatformApp = () => {
    if (!user) {
      return <Navigate to="/login" />;
    }

    return (
      <div className="App">
        <nav className="navbar">
          <h1>🌍 EcoRise</h1>
          <div className="nav-links">
            <Link to="/app">Dashboard</Link>
            <Link to="/app/wastesnap">WasteSnap</Link>
            <Link to="/app/floodsafe">FloodSafe</Link>
            <Link to="/app/ecobot">EcoBot</Link>
            <select value={language} onChange={handleLanguageChange} className="lang-select">
              <option value="english">English</option>
              <option value="kinyarwanda">Kinyarwanda</option>
            </select>
            <button onClick={handleLogout} className="logout-btn">Logout</button>
          </div>
        </nav>
        <Routes>
          <Route path="/app" element={<Dashboard userId={user._id} userName={user.name} />} />
          <Route path="/app/wastesnap" element={<WasteSnap userId={user._id} language={language} />} />
          <Route path="/app/floodsafe" element={<FloodSafe userId={user._id} language={language} />} />
          <Route path="/app/ecobot" element={<EcoBot language={language} />} />
        </Routes>
      </div>
    );
  };

  return (
    <Router>
      <Routes>
        {/* Public Landing Page */}
        <Route path="/" element={<Landing />} />
        
        {/* Login Page */}
        <Route path="/login" element={user ? <Navigate to="/app" /> : <Login onLogin={handleLogin} />} />
        
        {/* Platform App (protected) */}
        <Route path="/app/*" element={<PlatformApp />} />
        
        {/* Redirect any other route to landing */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
