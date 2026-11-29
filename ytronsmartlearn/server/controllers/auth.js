const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const httpError = require('../utils/httpError');

const sign = (u) => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const out = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role, avatar: u.avatar });

exports.register = async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) throw httpError(400, 'Name, email and password are required');
  if (!/^\S+@\S+\.\S+$/.test(email)) throw httpError(400, 'Enter a valid email address');
  if (password.length < 6) throw httpError(400, 'Password must be at least 6 characters');
  if (await User.findOne({ email: email.toLowerCase() })) throw httpError(409, 'Email is already registered');
  // Only student/instructor can self-register.
  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 10), role: role === 'instructor' ? 'instructor' : 'student' });
  res.status(201).json({ token: sign(user), user: out(user) });
};

const login = async (req, res, adminOnly = false) => {
  const { email, password } = req.body;
  if (!email || !password) throw httpError(400, 'Email and password are required');
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) throw httpError(401, 'Invalid email or password');
  if (user.status === 'blocked') throw httpError(403, 'Your account is blocked');
  if (adminOnly && user.role !== 'admin') throw httpError(403, 'This login is for admins only');
  res.json({ token: sign(user), user: out(user) });
};

exports.login = (req, res) => login(req, res);
exports.adminLogin = (req, res) => login(req, res, true);
exports.me = (req, res) => res.json({ user: out(req.user) });

exports.updateProfile = async (req, res) => {
  const { name, avatar, currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+passwordHash');
  if (name) user.name = name;
  if (avatar !== undefined) user.avatar = avatar;
  if (newPassword) {
    if (!(await bcrypt.compare(currentPassword || '', user.passwordHash))) throw httpError(400, 'Current password is incorrect');
    if (newPassword.length < 6) throw httpError(400, 'New password must be at least 6 characters');
    user.passwordHash = await bcrypt.hash(newPassword, 10);
  }
  await user.save();
  res.json({ user: out(user) });
};
