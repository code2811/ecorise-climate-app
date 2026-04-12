import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import WasteSnap from './pages/WasteSnap';
import FloodSafe from './pages/FloodSafe';
import EcoBot from './pages/EcoBot';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <h1>🌍 EcoRise</h1>
          <div className="nav-links">
            <Link to="/">WasteSnap</Link>
            <Link to="/floodsafe">FloodSafe</Link>
            <Link to="/ecobot">EcoBot</Link>
          </div>
        </nav>
        <Routes>
          <Route path="/" element={<WasteSnap />} />
          <Route path="/floodsafe" element={<FloodSafe />} />
          <Route path="/ecobot" element={<EcoBot />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
