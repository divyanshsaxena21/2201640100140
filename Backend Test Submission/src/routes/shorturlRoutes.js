// Routes for short URL microservice
const express = require('express');
const router = express.Router();
const controller = require('../controllers/shorturlController');
const { Log } = require('../../../Logging Middleware/logEvent');
const axios = require('axios');

router.post('/shorturls', controller.createShortUrl);
router.get('/shorturls/:shortcode', controller.getShortUrlStats);
router.get('/:shortcode', controller.redirectShortUrl);

// Frontend log endpoint for logging from React app
router.post('/frontend-log', async (req, res) => {
  const { stack, level, package: pkg, message } = req.body;
  try {
    await Log(stack, level, pkg, message);
    res.status(200).json({ message: 'Frontend log sent' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Proxy registration endpoint to bypass CORS for frontend
router.post('/proxy-register', async (req, res) => {
  try {
    const response = await axios.post('http://20.244.56.144/evaluation-service/register', req.body);
    res.status(response.status).json(response.data);
  } catch (err) {
    res.status(err.response?.status || 500).json({ message: err.response?.data?.message || 'Proxy registration failed' });
  }
});

module.exports = router;
