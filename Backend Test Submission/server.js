// Entry point for the URL Shortener Microservice
const express = require('express');
const bodyParser = require('body-parser');
const shorturlRoutes = require('./src/routes/shorturlRoutes');
const { Log } = require('../Logging Middleware/logEvent');
const app = express();
const PORT = process.env.PORT || 5000;

app.use(bodyParser.json());


// Log only POST requests
app.use(async (req, res, next) => {
  if (req.method === 'POST') {
    await Log('backend', 'info', 'middleware', `Incoming request: ${req.method} ${req.originalUrl}`);
  }
  next();
});

app.use('/', shorturlRoutes);

// Error handler
app.use(async (err, req, res, next) => {
  await Log('backend', 'error', 'middleware', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
