// Frontend Logging Middleware: sends logs to the backend or directly to the logging API if needed
import axios from 'axios';

// You can adjust this to send logs to your backend or directly to the logging API
export async function logFrontendEvent(stack, level, pkg, message) {
  // Only log allowed values
  const allowedStacks = ['frontend'];
  const allowedLevels = ['debug', 'info', 'warn', 'fatal', 'error'];
  const allowedPackages = [
    'api', 'component', 'hook', 'page', 'state', 'style',
    'auth', 'config', 'middleware', 'utils'
  ];
  if (!allowedStacks.includes(stack) || !allowedLevels.includes(level) || !allowedPackages.includes(pkg)) return;
  if (!message || typeof message !== 'string') return;

  // Example: send to backend for logging
  try {
    await axios.post('http://localhost:5000/frontend-log', {
      stack, level, package: pkg, message
    });
  } catch (err) {
    // Optionally handle frontend log errors silently
  }
}
