// Model for a short URL entry
module.exports = class ShortUrl {
  constructor({ originalUrl, shortcode, createdAt, expiry, clicks = [] }) {
    this.originalUrl = originalUrl;
    this.shortcode = shortcode;
    this.createdAt = createdAt;
    this.expiry = expiry;
    this.clicks = clicks; // Array of { timestamp, referrer, geo }
  }
};
