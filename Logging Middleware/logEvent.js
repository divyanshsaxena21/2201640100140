const axios = require('axios');

// Define allowed stack, level, and package values
const ALLOWED_STACKS = ['backend', 'frontend'];
const ALLOWED_LEVELS = ['debug', 'info', 'warn', 'fatal', 'error'];
const ALLOWED_PACKAGES = [
  // Backend only
  'cache', 'controller', 'cron-job', 'db', 'domain', 'handler', 'repository', 'route', 'service',
  // Frontend only
  'api', 'component', 'hook', 'page', 'state', 'style',
  // Both
  'auth', 'config', 'middleware', 'utils'
];

// API URLs
const LOG_API_URL = 'http://20.244.56.144/evaluation-service/logs';
const AUTH_API_URL = 'http://20.244.56.144/evaluation-service/auth';

// Authorization Payloads (Access codes)
const AUTH_PAYLOADS = [
  {
    email: "ramkrishna@abc.edu",
    name: "Ram Krishna",
    rollNo: "aa1bb",
    accessCode: "xgAsNC",
    clientID: "d9cbb699-6a27-44a5-8d59-8b1befa816da",
    clientSecret: "tVJaaaRBSeXcRXeM"
  },
  {
    email: "ramkrishna@abc.edu",
    name: "Ram Krishna",
    rollNo: "aa1bb",
    accessCode: "sAWTuR",
    clientID: "d9cbb699-6a27-44a5-8d59-8b1befa816da",
    clientSecret: "tVJaaaRBSeXcRXeM"
  }
];

let cachedToken = null;
let tokenExpiry = 0;

// Function to get auth token with added logging outside of the function to avoid recursion
async function getAuthToken() {
  const now = Math.floor(Date.now() / 1000);

  // If token is cached and still valid, return it
  if (cachedToken && tokenExpiry > now + 60) {
    console.log('Returning cached token:', cachedToken);
    return cachedToken;
  }

  // Try each access code in sequence
  for (const payload of AUTH_PAYLOADS) {
    try {
      console.log('Attempting to get auth token with payload:', payload); // Log payload attempt
      const res = await axios.post(AUTH_API_URL, payload);

      // Handle success and store the token
      if (res.data.access_token) {
        cachedToken = res.data.access_token;
        tokenExpiry = res.data.expires_in || (now + 1800); // Set token expiry (fallback 30min)

        console.log('Received token:', cachedToken); // Log received token
        return cachedToken;
      } else if (res.data.message && res.data.message === "given access code is invalid") {
        console.log('Invalid access code:', payload.accessCode); // Log invalid access code
        continue; // Try the next payload if the current access code is invalid
      }
    } catch (err) {
      // Log full error response
      console.log('Error while getting auth token:', err.message);
      if (err.response) {
        // Log response data if present
        console.log('Error response:', err.response.data);
        console.log('Error status:', err.response.status);
      }
      continue;
    }
  }

  // Return null if all access code attempts fail
  console.log('All access codes failed, no token obtained');
  return null;
}

// Function to log events
async function Log(stack, level, pkg, message) {
  // Validate inputs
  if (!ALLOWED_STACKS.includes(stack)) throw new Error('Invalid stack');
  if (!ALLOWED_LEVELS.includes(level)) throw new Error('Invalid level');
  if (!ALLOWED_PACKAGES.includes(pkg)) throw new Error('Invalid package');
  if (typeof message !== 'string' || !message.trim()) throw new Error('Message must be a non-empty string');

  const logData = {
    stack,
    level,
    package: pkg,
    message
  };

  try {
    // Get auth token before logging
    const token = await getAuthToken();
    if (!token) throw new Error('No auth token');

    console.log('Sending log with token:', token); // Log token before sending the request

    // Send log data to the logging API
    const response = await axios.post(LOG_API_URL, logData, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    // Log the response and return the log ID
    console.log('Log response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Failed to log event:', error.message);
    return null; // Return null if logging fails
  }
}

// Export the Log function for use in the microservice
module.exports = { Log };
