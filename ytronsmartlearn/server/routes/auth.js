const r = require('express').Router();
const c = require('../controllers/auth');
const { protect } = require('../middleware/auth');
r.post('/register', c.register);
r.post('/login', c.login);
r.post('/admin/login', c.adminLogin);
r.get('/me', protect, c.me);
r.put('/profile', protect, c.updateProfile);
module.exports = r;
