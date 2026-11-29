const r = require('express').Router();
const c = require('../controllers/course');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const inst = [protect, authorize('instructor', 'admin')];

// Courses
r.get('/courses', c.list);
r.get('/courses/:id', optionalAuth, c.get);
r.post('/courses', ...inst, c.create);
r.put('/courses/:id', ...inst, c.update);
r.delete('/courses/:id', ...inst, c.remove);
r.get('/courses/:id/learn', protect, c.learn);
r.post('/courses/:id/modules', ...inst, c.addModule);
// Instructor
r.get('/instructor/courses', ...inst, c.mine);
r.post('/instructor/courses', ...inst, c.create);
r.get('/instructor/courses/:id/students', ...inst, c.students);
// Modules & lessons
r.put('/modules/:id', ...inst, c.updateModule);
r.delete('/modules/:id', ...inst, c.deleteModule);
r.post('/modules/:id/lessons', ...inst, c.addLesson);
r.put('/lessons/:id', ...inst, c.updateLesson);
r.delete('/lessons/:id', ...inst, c.deleteLesson);
// Categories (read: public, write: admin)
r.get('/categories', c.categories);
r.post('/categories', protect, authorize('admin'), c.addCategory);
r.put('/categories/:id', protect, authorize('admin'), c.updateCategory);
r.delete('/categories/:id', protect, authorize('admin'), c.deleteCategory);
module.exports = r;
