const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret.trim().length < 32) {
  console.error('Set JWT_SECRET to a unique, randomly generated value of at least 32 characters before starting the server.');
  process.exit(1);
}

exports.KEY = jwtSecret;
exports.TimeOut = "1h"
exports.MongoDB_Name = process.env.MONGODB_USER || ""
exports.MongoDB_Pass = process.env.MONGODB_PASSWORD || ""
