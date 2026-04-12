import React, { useState, useEffect } from 'react';
import axios from 'axios';

function FloodSafe() {
  const [location, setLocation] = useState(null);
  const [weather, setWeather] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        (error) => console.error('Error getting location:', error)
      );
    }
  }, []);

  const fetchWeatherAlerts = async () => {
    if (!location) return;

    setLoading(true);
    try {
      const response = await axios.post('/api/floodsafe/alerts', {
        latitude: location.latitude,
        longitude: location.longitude,
        userId: 'demo-user'
      });
      setWeather(response.data.weather);
      setAlerts(response.data.alerts);
    } catch (error) {
      alert('Error fetching weather data: ' + error.message);
    }
    setLoading(false);
  };

  return (
    <div className="page-container">
      <h2>🌊 FloodSafe</h2>
      <p>Real-time flood and weather alerts for your location</p>

      <button onClick={fetchWeatherAlerts} disabled={!location || loading}>
        {loading ? 'Loading...' : 'Get Weather Alerts'}
      </button>

      {weather && (
        <div className="result-card">
          <h3>Current Weather - {weather.name}</h3>
          <p><strong>Temperature:</strong> {weather.main.temp}°C</p>
          <p><strong>Conditions:</strong> {weather.weather[0].description}</p>
          <p><strong>Humidity:</strong> {weather.main.humidity}%</p>
        </div>
      )}

      {alerts.length > 0 && (
        <div>
          <h3>⚠️ Active Alerts</h3>
          {alerts.map((alert, index) => (
            <div key={index} className={`alert ${alert.severity}`}>
              <strong>{alert.type.toUpperCase()}</strong>
              <p>{alert.message}</p>
            </div>
          ))}
        </div>
      )}

      {alerts.length === 0 && weather && (
        <p style={{ marginTop: '1rem', color: 'green' }}>✓ No active alerts for your area</p>
      )}
    </div>
  );
}

export default FloodSafe;
