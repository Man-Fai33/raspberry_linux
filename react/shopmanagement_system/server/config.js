const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

exports.KEY = "928e7aab-68d9-466b-b30d-e2430f6ae801"
exports.TimeOut = "1h"
exports.MongoDB_Name = process.env.MONGODB_USER || ""
exports.MongoDB_Pass = process.env.MONGODB_PASSWORD || ""
