// 7-day forecast from Open-Meteo (free, no API key needed).
const axios = require('axios');
const { SECTORS } = require('../config/catalog');

const CACHE_MS = 60 * 60 * 1000;
const cache = new Map();

// Turn Open-Meteo daily arrays into the summary the rules engine uses.
function summarize(daily) {
  const rain = (daily.precipitation_sum || []).map((v) => v || 0);
  const tmax = (daily.temperature_2m_max || []).filter((v) => v != null);
  return {
    available: rain.length > 0,
    days: rain.length,
    totalRainMm: Math.round(rain.reduce((a, b) => a + b, 0) * 10) / 10,
    heavyRainDays: rain.filter((v) => v >= 20).length,
    dryDays: rain.filter((v) => v < 1).length,
    maxTempC: tmax.length ? Math.max(...tmax) : null,
    source: 'open-meteo',
  };
}

async function getForecast(sector) {
  const loc = SECTORS[sector];
  if (!loc) return { available: false, source: 'unknown-sector' };

  const hit = cache.get(sector);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.data;

  try {
    const { data } = await axios.get('https://api.open-meteo.com/v1/forecast', {
      params: {
        latitude: loc.lat,
        longitude: loc.lon,
        daily: 'precipitation_sum,temperature_2m_max',
        forecast_days: 7,
        timezone: 'Africa/Kigali',
      },
      timeout: 8000,
    });
    const summary = summarize(data.daily || {});
    cache.set(sector, { at: Date.now(), data: summary });
    return summary;
  } catch (err) {
    console.warn(`Weather unavailable for ${sector}: ${err.message}`);
    return { available: false, source: 'unavailable' };
  }
}

module.exports = { getForecast, summarize };
