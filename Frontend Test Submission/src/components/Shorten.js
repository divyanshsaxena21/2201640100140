import React, { useState } from 'react';
import axios from 'axios';
import { logFrontendEvent } from '../loggingMiddleware';

const Shorten = () => {
  const [urls, setUrls] = useState([{ url: '', validity: '', shortcode: '' }]);
  const [results, setResults] = useState([]);
  const [error, setError] = useState(null);

  const handleChange = (idx, e) => {
    const newUrls = [...urls];
    newUrls[idx][e.target.name] = e.target.value;
    setUrls(newUrls);
  };

  const addField = () => {
    if (urls.length < 5) setUrls([...urls, { url: '', validity: '', shortcode: '' }]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setResults([]);
    try {
      const res = await Promise.all(urls.map(async (item) => {
        // Client-side validation
        if (!/^https?:\/\/.+/.test(item.url)) throw new Error('Invalid URL format');
        if (item.validity && isNaN(Number(item.validity))) throw new Error('Validity must be an integer');
        // Logging frontend event
        await logFrontendEvent('frontend', 'info', 'component', `Shorten request for ${item.url}`);
        const response = await axios.post('http://localhost:5000/shorturls', {
          url: item.url,
          validity: item.validity ? Number(item.validity) : undefined,
          shortcode: item.shortcode || undefined
        });
        return response.data;
      }));
      setResults(res);
    } catch (err) {
      setError(err.message || 'Shorten failed');
    }
  };

  return (
    <div style={{ maxWidth: 600, margin: 'auto', marginTop: 40 }}>
      <h2>Shorten URLs</h2>
      <form onSubmit={handleSubmit}>
        {urls.map((item, idx) => (
          <div key={idx} style={{ marginBottom: 10 }}>
            <input name="url" placeholder="Long URL" value={item.url} onChange={e => handleChange(idx, e)} required style={{ width: 250 }} />
            <input name="validity" placeholder="Validity (min)" value={item.validity} onChange={e => handleChange(idx, e)} style={{ width: 100, marginLeft: 10 }} />
            <input name="shortcode" placeholder="Shortcode (optional)" value={item.shortcode} onChange={e => handleChange(idx, e)} style={{ width: 150, marginLeft: 10 }} />
          </div>
        ))}
        {urls.length < 5 && <button type="button" onClick={addField}>Add URL</button>}
        <button type="submit">Shorten</button>
      </form>
      {results.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <h4>Results</h4>
          {results.map((r, i) => (
            <div key={i}>
              <b>Short Link:</b> <a href={r.shortLink} target="_blank" rel="noopener noreferrer">{r.shortLink}</a><br />
              <b>Expiry:</b> {r.expiry}
            </div>
          ))}
        </div>
      )}
      {error && <div style={{ color: 'red', marginTop: 20 }}>{error}</div>}
    </div>
  );
};

export default Shorten;
