import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

function Dashboard({ userId, userName }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [userId, fetchDashboardData]);

  const fetchDashboardData = useCallback(async () => {
    try {
      const response = await axios.get(`/api/dashboard/${userId}`);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
    setLoading(false);
  }, [userId]);

  if (loading) return <div className="page-container">Loading...</div>;

  return (
    <div className="page-container">
      <h2>🌾 Welcome, {userName}!</h2>
      <p>Your Climate Action Dashboard</p>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>📸 Waste Scans</h3>
          <p className="stat-number">{stats?.wasteScans || 0}</p>
          <small>Total items analyzed</small>
        </div>

        <div className="stat-card">
          <h3>♻️ Recycled</h3>
          <p className="stat-number">{stats?.recycledItems || 0}</p>
          <small>Items properly recycled</small>
        </div>

        <div className="stat-card">
          <h3>🌊 Weather Alerts</h3>
          <p className="stat-number">{stats?.alerts || 0}</p>
          <small>Flood warnings received</small>
        </div>

        <div className="stat-card">
          <h3>💬 EcoBot Chats</h3>
          <p className="stat-number">{stats?.chatSessions || 0}</p>
          <small>Questions answered</small>
        </div>
      </div>

      <div className="impact-section">
        <h3>🌍 Your Environmental Impact</h3>
        <div className="impact-card">
          <p><strong>CO₂ Saved:</strong> {stats?.co2Saved || 0} kg</p>
          <p><strong>Trees Equivalent:</strong> {Math.round((stats?.co2Saved || 0) / 21)} trees</p>
          <p><strong>Member Since:</strong> {new Date(stats?.memberSince).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="quick-actions">
        <h3>Quick Actions</h3>
        <div className="action-buttons">
          <a href="/" className="action-btn">📸 Scan Waste</a>
          <a href="/floodsafe" className="action-btn">🌊 Check Weather</a>
          <a href="/ecobot" className="action-btn">💬 Ask EcoBot</a>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
