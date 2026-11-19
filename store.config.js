// App Store listing for `eas metadata:push` (eas.json points here).
// Everything lives in store.config.json, except the App Review contact (name, email, phone),
// which stays in .store-review.local.json on this computer only and is never committed.
const fs = require('fs');
const path = require('path');

const config = require('./store.config.json');
const contactFile = path.join(__dirname, '.store-review.local.json');
if (fs.existsSync(contactFile)) {
  config.apple.review = { ...JSON.parse(fs.readFileSync(contactFile, 'utf8')), ...config.apple.review };
}
module.exports = config;
