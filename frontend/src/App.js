import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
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

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <h1>🌍 EcoRise</h1>
          <div className="nav-links">
            <Link to="/">Dashboard</Link>
            <Link to="/wastesnap">WasteSnap</Link>
            <Link to="/floodsafe">FloodSafe</Link>
            <Link to="/ecobot">EcoBot</Link>
            <select value={language} onChange={handleLanguageChange} className="lang-select">
              <option value="english">English</option>
              <option value="kinyarwanda">Kinyarwanda</option>
            </select>
            <button onClick={handleLogout} className="logout-btn">Logout</button>
          </div>
        </nav>
        <Routes>
          <Route path="/" element={<Dashboard userId={user._id} userName={user.name} />} />
          <Route path="/wastesnap" element={<WasteSnap userId={user._id} language={language} />} />
          <Route path="/floodsafe" element={<FloodSafe userId={user._id} language={language} />} />
          <Route path="/ecobot" element={<EcoBot language={language} />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
