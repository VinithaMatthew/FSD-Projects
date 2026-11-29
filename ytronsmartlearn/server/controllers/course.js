const { Course, Category, Module, Lesson, Enrollment, Progress, Quiz, QuizAttempt, Certificate, ChatSession, ChatMessage, User } = require('../models');
const httpError = require('../utils/httpError');

const own = (course, user) => user.role === 'admin' || String(course.instructorId) === String(user._id);
const findCourse = async (id) => { const c = await Course.findById(id); if (!c) throw httpError(404, 'Course not found'); return c; };
const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
const FIELDS = ['title', 'description', 'thumbnailUrl', 'categoryId', 'level', 'price'];

const outline = async (courseId, full) => {
  const modules = await Module.find({ courseId }).sort('order').lean();
  const lessons = await Lesson.find({ courseId }).select(full ? '' : '-content -videoUrl -resourceUrl').sort('order').lean();
  return modules.map((m) => ({ ...m, lessons: lessons.filter((l) => String(l.moduleId) === String(m._id)) }));
};
exports.outline = outline;

// ---------- Courses ----------
exports.list = async (req, res) => {
  const { q, category, level, page = 1, limit = 12 } = req.query;
  const f = { status: 'published' };
  if (q) f.title = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (category) f.categoryId = category;
  if (level) f.level = level;
  const [courses, total] = await Promise.all([
    Course.find(f).populate('categoryId', 'name').populate('instructorId', 'name').sort('-createdAt').skip((page - 1) * limit).limit(+limit),
    Course.countDocuments(f),
  ]);
  res.json({ courses, total, pages: Math.ceil(total / limit) });
};

exports.get = async (req, res) => {
  const course = await Course.findById(req.params.id).populate('categoryId', 'name').populate('instructorId', 'name avatar');
  if (!course) throw httpError(404, 'Course not found');
  const canSee = course.status === 'published' || (req.user && own({ instructorId: course.instructorId._id }, req.user));
  if (!canSee) throw httpError(404, 'Course not found');
  const enrolled = req.user ? !!(await Enrollment.exists({ studentId: req.user._id, courseId: course._id })) : false;
  res.json({ course, modules: await outline(course._id, false), enrolled });
};

exports.create = async (req, res) => {
  const course = await Course.create({ ...pick(req.body, FIELDS), instructorId: req.user._id, status: 'draft' });
  res.status(201).json({ course });
};

exports.update = async (req, res) => {
  const course = await findCourse(req.params.id);
  if (!own(course, req.user)) throw httpError(403, 'You can only edit your own courses');
  Object.assign(course, pick(req.body, FIELDS));
  if (req.body.status) {
    if (!['draft', 'published', 'unpublished'].includes(req.body.status)) throw httpError(400, 'Invalid status');
    course.status = req.body.status;
  }
  await course.save();
  res.json({ course });
};

exports.remove = async (req, res) => {
  const course = await findCourse(req.params.id);
  if (!own(course, req.user)) throw httpError(403, 'You can only delete your own courses');
  const id = course._id;
  const sessions = await ChatSession.find({ courseId: id }).select('_id');
  await Promise.all([
    Module.deleteMany({ courseId: id }), Lesson.deleteMany({ courseId: id }), Enrollment.deleteMany({ courseId: id }),
    Progress.deleteMany({ courseId: id }), Quiz.deleteMany({ courseId: id }), QuizAttempt.deleteMany({ courseId: id }),
    Certificate.deleteMany({ courseId: id }), ChatMessage.deleteMany({ sessionId: { $in: sessions.map((s) => s._id) } }),
    ChatSession.deleteMany({ courseId: id }), course.deleteOne(),
  ]);
  res.json({ message: 'Course deleted' });
};

// Full lesson content — only for enrolled students, the owner, or admin
exports.learn = async (req, res) => {
  const course = await findCourse(req.params.id);
  const enrollment = await Enrollment.findOne({ studentId: req.user._id, courseId: course._id });
  if (!enrollment && !own(course, req.user)) throw httpError(403, 'Enroll in this course to access its lessons');
  const [modules, progress, quizzes, certificate] = await Promise.all([
    outline(course._id, true),
    Progress.findOne({ studentId: req.user._id, courseId: course._id }),
    Quiz.find({ courseId: course._id }).select('title moduleId passMark'),
    Certificate.findOne({ studentId: req.user._id, courseId: course._id }),
  ]);
  res.json({ course, modules, progress, quizzes, certificate });
};

// Instructor
exports.mine = async (req, res) => {
  const courses = await Course.find({ instructorId: req.user._id }).populate('categoryId', 'name').sort('-createdAt');
  res.json({ courses });
};
exports.students = async (req, res) => {
  const course = await findCourse(req.params.id);
  if (!own(course, req.user)) throw httpError(403, 'Not your course');
  const enrollments = await Enrollment.find({ courseId: course._id }).populate('studentId', 'name email').lean();
  const progress = await Progress.find({ courseId: course._id }).lean();
  res.json({ students: enrollments.map((e) => ({ ...e, percentage: progress.find((p) => String(p.studentId) === String(e.studentId._id))?.percentage || 0 })) });
};

// ---------- Modules & lessons ----------
const courseOf = async (Model, id, user) => {
  const doc = await Model.findById(id); if (!doc) throw httpError(404, 'Not found');
  const course = await findCourse(doc.courseId || id);
  if (!own(course, user)) throw httpError(403, 'You can only manage your own course content');
  return doc;
};
exports.addModule = async (req, res) => {
  const course = await findCourse(req.params.id);
  if (!own(course, req.user)) throw httpError(403, 'Not your course');
  const order = await Module.countDocuments({ courseId: course._id });
  res.status(201).json({ module: await Module.create({ courseId: course._id, title: req.body.title, order: req.body.order ?? order }) });
};
exports.updateModule = async (req, res) => {
  const m = await courseOf(Module, req.params.id, req.user);
  Object.assign(m, pick(req.body, ['title', 'order'])); await m.save(); res.json({ module: m });
};
exports.deleteModule = async (req, res) => {
  const m = await courseOf(Module, req.params.id, req.user);
  await Lesson.deleteMany({ moduleId: m._id }); await m.deleteOne(); res.json({ message: 'Module deleted' });
};
exports.addLesson = async (req, res) => {
  const m = await courseOf(Module, req.params.id, req.user);
  const order = await Lesson.countDocuments({ moduleId: m._id });
  const lesson = await Lesson.create({ ...pick(req.body, ['title', 'content', 'videoUrl', 'resourceUrl', 'duration']), order: req.body.order ?? order, moduleId: m._id, courseId: m.courseId });
  res.status(201).json({ lesson });
};
exports.updateLesson = async (req, res) => {
  const l = await courseOf(Lesson, req.params.id, req.user);
  Object.assign(l, pick(req.body, ['title', 'content', 'videoUrl', 'resourceUrl', 'duration', 'order'])); await l.save(); res.json({ lesson: l });
};
exports.deleteLesson = async (req, res) => {
  const l = await courseOf(Lesson, req.params.id, req.user);
  await l.deleteOne(); res.json({ message: 'Lesson deleted' });
};

// ---------- Categories ----------
exports.categories = async (req, res) => res.json({ categories: await Category.find().sort('name') });
exports.addCategory = async (req, res) => res.status(201).json({ category: await Category.create(pick(req.body, ['name', 'description'])) });
exports.updateCategory = async (req, res) => {
  const c = await Category.findByIdAndUpdate(req.params.id, pick(req.body, ['name', 'description']), { new: true, runValidators: true });
  if (!c) throw httpError(404, 'Category not found'); res.json({ category: c });
};
exports.deleteCategory = async (req, res) => {
  if (await Course.exists({ categoryId: req.params.id })) throw httpError(400, 'Category is used by courses');
  await Category.findByIdAndDelete(req.params.id); res.json({ message: 'Category deleted' });
};
