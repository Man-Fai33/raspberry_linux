const jwt = require('jsonwebtoken');
const config = require('./config');
function getToken(email) {
  return jwt.sign({ email }, config.KEY, { expiresIn: config.TimeOut, algorithm: 'HS256' });
}
function verifyToken(req, res, next) {
  const match = /^Bearer ([^\s]+)$/i.exec(req.get('Authorization') || '');
  if (!match) return res.status(401).json({ status: 'failed', error: 'Token is required' });
  try {
    const decoded = jwt.verify(match[1], config.KEY, { algorithms: ['HS256'] });
    if (typeof decoded.email !== 'string' || !decoded.email) throw new Error('Missing token identity');
    req.decoded = decoded;
  } catch {
    return res.status(401).json({ status: 'failed', error: 'Invalid token' });
  }
  next();
}
module.exports = { getToken, verifyToken };
