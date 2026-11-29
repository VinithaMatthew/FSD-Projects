const jwt = require('jsonwebtoken');
const { User } = require('../models');
const httpError = require('../utils/httpError');

const load = async (req) => {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Bearer ')) return null;
  let payload;
  try { payload = jwt.verify(h.slice(7), process.env.JWT_SECRET); } catch { throw httpError(401, 'Invalid or expired token'); }
  const user = await User.findById(payload.id);
  if (!user) throw httpError(401, 'User no longer exists');
  if (user.status === 'blocked') throw httpError(403, 'Your account is blocked');
  return user;
};
// Token required
exports.protect = async (req, res, next) => {
  const user = await load(req);
  if (!user) throw httpError(401, 'Please log in to continue');
  req.user = user; next();
};
// Token optional (public routes that behave differently when logged in)
exports.optionalAuth = async (req, res, next) => { req.user = await load(req); next(); };
// Role check — enforced on the backend
exports.authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) throw httpError(403, `Role '${req.user.role}' is not allowed to do this`);
  next();
};
