const r = require('express').Router();
const c = require('../controllers/quiz');
const { protect, authorize } = require('../middleware/auth');
r.post('/', protect, authorize('instructor', 'admin'), c.create);
r.delete('/:id', protect, authorize('instructor', 'admin'), c.remove);
r.get('/course/:courseId', protect, c.byCourse);
r.get('/:id', protect, c.get);
r.post('/:id/attempt', protect, authorize('student'), c.attempt);
module.exports = r;
