const { Quiz, QuizAttempt, Course, Enrollment } = require('../models');
const httpError = require('../utils/httpError');
const { syncCompletion } = require('../services/completion');

const isOwner = (course, user) => user.role === 'admin' || String(course.instructorId) === String(user._id);

exports.create = async (req, res) => {
  const { courseId, moduleId, title, passMark, questions } = req.body;
  const course = await Course.findById(courseId);
  if (!course) throw httpError(404, 'Course not found');
  if (!isOwner(course, req.user)) throw httpError(403, 'You can only add quizzes to your own course');
  if (!Array.isArray(questions) || !questions.length) throw httpError(400, 'Add at least one question');
  for (const q of questions) if (!q.question || !Array.isArray(q.options) || q.options.length < 2 || !(q.correctIndex >= 0 && q.correctIndex < q.options.length))
    throw httpError(400, 'Each question needs text, 2+ options and a valid correct answer');
  res.status(201).json({ quiz: await Quiz.create({ courseId, moduleId: moduleId || undefined, title, passMark, questions }) });
};

exports.remove = async (req, res) => {
  const quiz = await Quiz.findById(req.params.id); if (!quiz) throw httpError(404, 'Quiz not found');
  if (!isOwner(await Course.findById(quiz.courseId), req.user)) throw httpError(403, 'Not your quiz');
  await quiz.deleteOne(); res.json({ message: 'Quiz deleted' });
};

exports.byCourse = async (req, res) => {
  const course = await Course.findById(req.params.courseId); if (!course) throw httpError(404, 'Course not found');
  const owner = isOwner(course, req.user);
  const q = Quiz.find({ courseId: course._id }); if (owner) q.select('+questions.correctIndex');
  res.json({ quizzes: await q });
};

// correct answers are never returned here
exports.get = async (req, res) => {
  const quiz = await Quiz.findById(req.params.id); if (!quiz) throw httpError(404, 'Quiz not found');
  const course = await Course.findById(quiz.courseId);
  if (!isOwner(course, req.user) && !(await Enrollment.exists({ studentId: req.user._id, courseId: quiz.courseId }))) throw httpError(403, 'Enroll to take this quiz');
  const attempts = await QuizAttempt.find({ studentId: req.user._id, quizId: quiz._id }).sort('-attemptedAt');
  res.json({ quiz, attempts });
};

exports.attempt = async (req, res) => {
  const quiz = await Quiz.findById(req.params.id).select('+questions.correctIndex');
  if (!quiz) throw httpError(404, 'Quiz not found');
  if (!(await Enrollment.exists({ studentId: req.user._id, courseId: quiz.courseId }))) throw httpError(403, 'Enroll to take this quiz');
  const answers = req.body.answers;
  if (!Array.isArray(answers) || answers.length !== quiz.questions.length) throw httpError(400, 'Answer every question');
  const results = quiz.questions.map((q, i) => ({ question: q.question, options: q.options, selected: answers[i], correctIndex: q.correctIndex, isCorrect: answers[i] === q.correctIndex }));
  const correct = results.filter((r) => r.isCorrect).length;
  const score = Math.round((correct / results.length) * 100);
  const attempt = await QuizAttempt.create({ studentId: req.user._id, quizId: quiz._id, courseId: quiz.courseId, score, correct, total: results.length, passed: score >= quiz.passMark, answers });
  await syncCompletion(req.user._id, quiz.courseId);
  res.status(201).json({ attempt, results, passMark: quiz.passMark });
};
