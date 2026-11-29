const { User, Course, Enrollment, Category, QuizAttempt, Certificate } = require('../models');
const httpError = require('../utils/httpError');

exports.stats = async (req, res) => {
  const [users, students, instructors, courses, published, enrollments, categories, attempts, certificates] = await Promise.all([
    User.countDocuments(), User.countDocuments({ role: 'student' }), User.countDocuments({ role: 'instructor' }),
    Course.countDocuments(), Course.countDocuments({ status: 'published' }), Enrollment.countDocuments(),
    Category.countDocuments(), QuizAttempt.countDocuments(), Certificate.countDocuments(),
  ]);
  res.json({ stats: { users, students, instructors, courses, published, enrollments, categories, attempts, certificates } });
};
exports.users = async (req, res) => {
  const f = {}; if (req.query.role) f.role = req.query.role;
  if (req.query.q) f.$or = [{ name: new RegExp(req.query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }, { email: new RegExp(req.query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }];
  res.json({ users: await User.find(f).sort('-createdAt') });
};
exports.updateUser = async (req, res) => {
  const { role, status } = req.body;
  if (String(req.params.id) === String(req.user._id)) throw httpError(400, 'You cannot change your own role or status');
  const update = {};
  if (role) { if (!['student', 'instructor', 'admin'].includes(role)) throw httpError(400, 'Invalid role'); update.role = role; }
  if (status) { if (!['active', 'blocked'].includes(status)) throw httpError(400, 'Invalid status'); update.status = status; }
  const user = await User.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!user) throw httpError(404, 'User not found'); res.json({ user });
};
exports.courses = async (req, res) => res.json({ courses: await Course.find().populate('instructorId', 'name email').populate('categoryId', 'name').sort('-createdAt') });
