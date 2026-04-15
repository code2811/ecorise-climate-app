import React, { useState } from 'react';
import axios from 'axios';

function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [language, setLanguage] = useState('english');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !name) return;

    setLoading(true);
    try {
      const response = await axios.post('/api/auth/login', {
        email,
        name,
        language
      });
      localStorage.setItem('user', JSON.stringify(response.data.user));
      localStorage.setItem('language', language);
      onLogin(response.data.user, language);
    } catch (error) {
      alert('Login failed: ' + error.message);
    }
    setLoading(false);
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>🌍 EcoRise</h1>
        <p>Climate Action Platform for East Africa</p>
        
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              required
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="form-group">
            <label>Language / Ururimi</label>
            <select value={language} onChange={(e) => setLanguage(e.target.value)}>
              <option value="english">English</option>
              <option value="kinyarwanda">Kinyarwanda</option>
            </select>
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'Loading...' : 'Get Started'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
