const mongoose = require('mongoose');
const { Schema, model } = mongoose;
const ref = (m, extra = {}) => ({ type: Schema.Types.ObjectId, ref: m, ...extra });
const T = { timestamps: true };

const User = model('User', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['student', 'instructor', 'admin'], default: 'student' },
  avatar: String,
  status: { type: String, enum: ['active', 'blocked'], default: 'active' },
}, T));

const Category = model('Category', new Schema({
  name: { type: String, required: true, unique: true, trim: true }, description: String,
}, T));

const Course = model('Course', new Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  thumbnailUrl: String,
  instructorId: ref('User', { required: true }),
  categoryId: ref('Category'),
  level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  price: { type: Number, default: 0 }, // 0 = free
  status: { type: String, enum: ['draft', 'published', 'unpublished'], default: 'draft' },
  enrollmentCount: { type: Number, default: 0 },
}, T));

const Module = model('Module', new Schema({
  courseId: ref('Course', { required: true, index: true }), title: { type: String, required: true }, order: { type: Number, default: 0 },
}, T));

const Lesson = model('Lesson', new Schema({
  courseId: ref('Course', { required: true, index: true }), moduleId: ref('Module', { required: true }),
  title: { type: String, required: true }, content: String, videoUrl: String, resourceUrl: String,
  order: { type: Number, default: 0 }, duration: { type: Number, default: 0 }, // minutes
}, T));

const Enrollment = model('Enrollment', new Schema({
  studentId: ref('User', { required: true }), courseId: ref('Course', { required: true }),
  enrolledAt: { type: Date, default: Date.now },
  completionStatus: { type: String, enum: ['in-progress', 'completed'], default: 'in-progress' }, completedAt: Date,
}, T).index({ studentId: 1, courseId: 1 }, { unique: true }));

const Progress = model('Progress', new Schema({
  studentId: ref('User', { required: true }), courseId: ref('Course', { required: true }),
  completedLessons: [ref('Lesson')], percentage: { type: Number, default: 0 }, lastLesson: ref('Lesson'),
}, T).index({ studentId: 1, courseId: 1 }, { unique: true }));

const Quiz = model('Quiz', new Schema({
  courseId: ref('Course', { required: true, index: true }), moduleId: ref('Module'),
  title: { type: String, required: true }, passMark: { type: Number, default: 60 },
  questions: [{
    question: { type: String, required: true },
    options: { type: [String], validate: (v) => v.length >= 2 },
    correctIndex: { type: Number, required: true, select: false }, // never sent to students
  }],
}, T));

const QuizAttempt = model('QuizAttempt', new Schema({
  studentId: ref('User', { required: true }), quizId: ref('Quiz', { required: true }), courseId: ref('Course'),
  score: Number, correct: Number, total: Number, passed: Boolean, answers: [Number], attemptedAt: { type: Date, default: Date.now },
}, T));

const Certificate = model('Certificate', new Schema({
  studentId: ref('User', { required: true }), courseId: ref('Course', { required: true }),
  certificateId: { type: String, unique: true }, issuedAt: { type: Date, default: Date.now },
}, T).index({ studentId: 1, courseId: 1 }, { unique: true }));

const ChatSession = model('ChatSession', new Schema({
  studentId: ref('User', { required: true }), courseId: ref('Course'), title: String,
}, T));

const ChatMessage = model('ChatMessage', new Schema({
  sessionId: ref('ChatSession', { required: true, index: true }),
  role: { type: String, enum: ['user', 'assistant'], required: true }, message: { type: String, required: true },
}, T));

module.exports = { User, Category, Course, Module, Lesson, Enrollment, Progress, Quiz, QuizAttempt, Certificate, ChatSession, ChatMessage };
