const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
  console.error('JWT_SECRET is required. Set it in the environment or in server/.env before starting the server.');
  process.exit(1);
}

exports.KEY = jwtSecret;
exports.TimeOut = "1h"
exports.MongoDB_Name = process.env.MONGODB_USER || ""
exports.MongoDB_Pass = process.env.MONGODB_PASSWORD || ""
