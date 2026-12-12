const express = require('express');
const router = express.Router();
const User = require('../models/user');
const { getToken, verifyToken } = require('../protect');
const { hasPassword, hashPassword, verifyPassword } = require('../passwords');
const fail = (res, code) => res.status(code).json({ status: 'failed' });

router.get('/', verifyToken, async (req, res) => {
  try {
    const user = await User.findOne({ email: req.decoded.email });
    return user ? res.json({ status: 'success', users: user }) : fail(res, 404);
  } catch { return fail(res, 500); }
});

router.post('/', async (req, res) => {
  const { type, email, password, username } = req.body || {};
  if (typeof email !== 'string' || !email || email.length > 254 || !hasPassword(password)) return fail(res, 400);
  try {
    if (type === 'signup') {
      if (typeof username !== 'string' || !username.trim() || username.length > 100) return fail(res, 400);
      const user = await User.create({ email, username, password: await hashPassword(password) });
      return res.json({ status: 'success', data: user });
    }
    if (type && type !== 'signin') return fail(res, 400);
    const user = await User.findOne({ email }).select('+password');
    const result = await verifyPassword(password, user?.password);
    if (!result.ok) return fail(res, 401);
    if (result.legacy) {
      const migration = await User.updateOne({ _id: user._id, password: user.password },
        { $set: { password: await hashPassword(password) } });
      if (!migration.modifiedCount) return fail(res, 401);
    }
    return res.json({ status: 'success', user: { ...user.toObject(), token: getToken(user.email) } });
  } catch (error) { return fail(res, error?.code === 11000 ? 409 : 500); }
});

router.put('/', verifyToken, async (req, res) => {
  const { username, password } = req.body || {};
  if (typeof username !== 'string' || !username.trim() || username.length > 100) return fail(res, 400);
  if (password != null && password !== '' && !hasPassword(password)) return fail(res, 400);
  try {
    const changes = { username };
    if (password) changes.password = await hashPassword(password);
    const user = await User.findOneAndUpdate({ email: req.decoded.email }, { $set: changes },
      { new: true, runValidators: true });
    return user ? res.json({ status: 'success', user }) : fail(res, 404);
  } catch { return fail(res, 500); }
});

module.exports = router;
