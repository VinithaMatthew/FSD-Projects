const r = require('express').Router();
const c = require('../controllers/ai');
const { protect } = require('../middleware/auth');
r.post('/chat', protect, c.chat);
r.get('/sessions', protect, c.sessions);
r.get('/sessions/:id', protect, c.session);
module.exports = r;
