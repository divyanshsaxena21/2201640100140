import React, { useState } from 'react';
import axios from 'axios';
import { logFrontendEvent } from '../loggingMiddleware';

const Analytics = () => {
  const [shortcode, setShortcode] = useState('');
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setStats(null);
    try {
      await logFrontendEvent('frontend', 'info', 'component', `Analytics request for ${shortcode}`);
      const res = await axios.get(`http://localhost:5000/shorturls/${shortcode}`);
      setStats(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch stats');
    }
  };

  return (
    <div style={{ maxWidth: 600, margin: 'auto', marginTop: 40 }}>
      <h2>Short URL Analytics</h2>
      <form onSubmit={handleSubmit}>
        <input placeholder="Shortcode" value={shortcode} onChange={e => setShortcode(e.target.value)} required />
        <button type="submit">Get Stats</button>
      </form>
      {stats && (
        <div style={{ marginTop: 20 }}>
          <b>Original URL:</b> {stats.originalUrl}<br />
          <b>Created At:</b> {stats.createdAt}<br />
          <b>Expiry:</b> {stats.expiry}<br />
          <b>Total Clicks:</b> {stats.totalClicks}<br />
          <h4>Click Details:</h4>
          <ul>
            {stats.clicks.map((c, i) => (
              <li key={i}>
                <b>Time:</b> {c.timestamp} | <b>Referrer:</b> {c.referrer} | <b>Geo:</b> {c.geo}
              </li>
            ))}
          </ul>
        </div>
      )}
      {error && <div style={{ color: 'red', marginTop: 20 }}>{error}</div>}
    </div>
  );
};

export default Analytics;
