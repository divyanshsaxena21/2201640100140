// Routes for short URL microservice
const express = require('express');
const router = express.Router();
const controller = require('../controllers/shorturlController');
const { Log } = require('../../../Logging Middleware/logEvent');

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

module.exports = router;
