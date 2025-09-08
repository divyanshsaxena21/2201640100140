// Service for handling short URL logic
const fs = require('fs').promises;
const path = require('path');
const ShortUrl = require('../models/shorturl');
const { getUniqueShortcode, isShortcodeUnique } = require('../utils/shortcode');
const DATA_PATH = path.join(__dirname, '../data/shorturls.json');

async function readData() {
  const data = await fs.readFile(DATA_PATH, 'utf-8');
  return JSON.parse(data);
}

async function writeData(data) {
  await fs.writeFile(DATA_PATH, JSON.stringify(data, null, 2));
}

async function createShortUrl({ url, validity = 30, shortcode }) {
  const data = await readData();
  let code = shortcode;
  if (code) {
    // Validate custom shortcode
    if (!/^[a-zA-Z0-9]{4,16}$/.test(code)) {
      throw new Error('Custom shortcode must be alphanumeric and 4-16 chars long');
    }
    if (!(await isShortcodeUnique(code))) {
      throw new Error('Shortcode already exists');
    }
  } else {
    code = await getUniqueShortcode(6);
  }
  const now = new Date();
  const expiry = new Date(now.getTime() + validity * 60000);
  const entry = new ShortUrl({
    originalUrl: url,
    shortcode: code,
    createdAt: now.toISOString(),
    expiry: expiry.toISOString(),
    clicks: []
  });
  data.push(entry);
  await writeData(data);
  return entry;
}

async function getShortUrl(shortcode) {
  const data = await readData();
  return data.find(e => e.shortcode === shortcode);
}

async function addClick(shortcode, clickData) {
  const data = await readData();
  const entry = data.find(e => e.shortcode === shortcode);
  if (!entry) return false;
  entry.clicks.push(clickData);
  await writeData(data);
  return true;
}

async function getStats(shortcode) {
  const entry = await getShortUrl(shortcode);
  if (!entry) return null;
  return {
    originalUrl: entry.originalUrl,
    shortcode: entry.shortcode,
    createdAt: entry.createdAt,
    expiry: entry.expiry,
    totalClicks: entry.clicks.length,
    clicks: entry.clicks
  };
}

module.exports = { createShortUrl, getShortUrl, addClick, getStats };
