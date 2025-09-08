// Utility to generate a unique shortcode
const fs = require('fs').promises;
const path = require('path');
const DATA_PATH = path.join(__dirname, '../data/shorturls.json');

function generateRandomShortcode(length = 6) {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

async function isShortcodeUnique(shortcode) {
  const data = JSON.parse(await fs.readFile(DATA_PATH, 'utf-8'));
  return !data.some(entry => entry.shortcode === shortcode);
}

async function getUniqueShortcode(length = 6) {
  let code;
  let unique = false;
  while (!unique) {
    code = generateRandomShortcode(length);
    unique = await isShortcodeUnique(code);
  }
  return code;
}

module.exports = { generateRandomShortcode, isShortcodeUnique, getUniqueShortcode };
