// Controller for short URL endpoints
const { createShortUrl, getShortUrl, addClick, getStats } = require('../services/shorturlService');
const { Log } = require('../../../Logging Middleware/logEvent');

exports.createShortUrl = async (req, res) => {
  const { url, validity, shortcode } = req.body;
  try {
    if (!url || typeof url !== 'string' || !/^https?:\/\/.+/.test(url)) {
      await Log('backend', 'error', 'controller', 'Invalid URL format');
      return res.status(400).json({ error: 'Invalid URL format' });
    }
    let entry = await createShortUrl({ url, validity, shortcode });
    await Log('backend', 'info', 'controller', `Short URL created: ${entry.shortcode}`);
    res.status(201).json({
      shortLink: `${req.protocol}://${req.get('host')}/${entry.shortcode}`,
      expiry: entry.expiry
    });
  } catch (err) {
    await Log('backend', 'error', 'controller', err.message);
    res.status(400).json({ error: err.message });
  }
};

exports.redirectShortUrl = async (req, res) => {
  const { shortcode } = req.params;
  try {
    const entry = await getShortUrl(shortcode);
    if (!entry) {
      await Log('backend', 'warn', 'controller', `Shortcode not found: ${shortcode}`);
      return res.status(404).json({ error: 'Shortcode not found' });
    }
    if (new Date(entry.expiry) < new Date()) {
      await Log('backend', 'warn', 'controller', `Shortcode expired: ${shortcode}`);
      return res.status(410).json({ error: 'Shortcode expired' });
    }
    // Log click
    const clickData = {
      timestamp: new Date().toISOString(),
      referrer: req.get('referer') || '',
      geo: req.ip // For demo, just IP. Real geo would use a geoip service.
    };
    await addClick(shortcode, clickData);
    await Log('backend', 'info', 'controller', `Redirected: ${shortcode}`);
    res.redirect(entry.originalUrl);
  } catch (err) {
    await Log('backend', 'error', 'controller', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getShortUrlStats = async (req, res) => {
  const { shortcode } = req.params;
  try {
    const stats = await getStats(shortcode);
    if (!stats) {
      await Log('backend', 'warn', 'controller', `Stats not found: ${shortcode}`);
      return res.status(404).json({ error: 'Shortcode not found' });
    }
    await Log('backend', 'info', 'controller', `Stats retrieved: ${shortcode}`);
    res.json(stats);
  } catch (err) {
    await Log('backend', 'error', 'controller', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
};
