const { Course, Enrollment, Progress, Lesson, Certificate, Quiz, QuizAttempt } = require('../models');
const httpError = require('../utils/httpError');
const { syncCompletion } = require('../services/completion');

exports.enroll = async (req, res) => {
  const course = await Course.findById(req.body.courseId);
  if (!course || course.status !== 'published') throw httpError(404, 'Course not available');
  if (await Enrollment.exists({ studentId: req.user._id, courseId: course._id })) throw httpError(409, 'Already enrolled');
  const enrollment = await Enrollment.create({ studentId: req.user._id, courseId: course._id });
  await Progress.create({ studentId: req.user._id, courseId: course._id });
  await Course.updateOne({ _id: course._id }, { $inc: { enrollmentCount: 1 } });
  res.status(201).json({ enrollment });
};

exports.my = async (req, res) => {
  const enrollments = await Enrollment.find({ studentId: req.user._id }).populate({ path: 'courseId', populate: { path: 'categoryId', select: 'name' } }).sort('-enrolledAt').lean();
  const progress = await Progress.find({ studentId: req.user._id }).lean();
  res.json({ enrollments: enrollments.filter((e) => e.courseId).map((e) => ({
    ...e, course: e.courseId, courseId: e.courseId._id,
    progress: progress.find((p) => String(p.courseId) === String(e.courseId._id)) || { percentage: 0 },
  })) });
};

exports.getProgress = async (req, res) => {
  res.json({ progress: await Progress.findOne({ studentId: req.user._id, courseId: req.params.courseId }) });
};

// body: { lessonId, completed (default true) }
exports.updateProgress = async (req, res) => {
  const { courseId } = req.params;
  const { lessonId, completed = true } = req.body;
  const prog = await Progress.findOne({ studentId: req.user._id, courseId });
  if (!prog) throw httpError(403, 'You are not enrolled in this course');
  if (!(await Lesson.exists({ _id: lessonId, courseId }))) throw httpError(404, 'Lesson not found in this course');
  prog.lastLesson = lessonId;
  const has = prog.completedLessons.some((id) => String(id) === lessonId);
  if (completed && !has) prog.completedLessons.push(lessonId);
  if (!completed && has) prog.completedLessons = prog.completedLessons.filter((id) => String(id) !== lessonId);
  await prog.save();
  await syncCompletion(req.user._id, courseId);
  const certificate = await Certificate.findOne({ studentId: req.user._id, courseId });
  res.json({ progress: await Progress.findById(prog._id), certificate });
};

exports.myCertificates = async (req, res) => {
  res.json({ certificates: await Certificate.find({ studentId: req.user._id }).populate('courseId', 'title').sort('-issuedAt') });
};
exports.certificate = async (req, res) => {
  const c = await Certificate.findOne({ studentId: req.user._id, courseId: req.params.courseId }).populate('courseId', 'title').populate('studentId', 'name');
  if (!c) throw httpError(404, 'Certificate not issued yet. Finish all lessons and pass all quizzes.');
  res.json({ certificate: c });
};

exports.dashboard = async (req, res) => {
  const [enrolled, completed, certs, attempts] = await Promise.all([
    Enrollment.countDocuments({ studentId: req.user._id }),
    Enrollment.countDocuments({ studentId: req.user._id, completionStatus: 'completed' }),
    Certificate.countDocuments({ studentId: req.user._id }),
    QuizAttempt.find({ studentId: req.user._id }).sort('-attemptedAt').limit(5).populate('quizId', 'title'),
  ]);
  res.json({ stats: { enrolled, completed, certificates: certs }, recentAttempts: attempts });
};
