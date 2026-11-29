const crypto = require('crypto');
const { Lesson, Progress, Quiz, QuizAttempt, Enrollment, Certificate } = require('../models');

exports.syncCompletion = async (studentId, courseId) => {
  const lessons = await Lesson.find({ courseId }).select('_id');
  const validLessonIds = lessons.map((lesson) => String(lesson._id));
  const progress = await Progress.findOne({ studentId, courseId });

  if (!progress) return 0;

  progress.completedLessons = progress.completedLessons.filter((lessonId) =>
    validLessonIds.includes(String(lessonId))
  );
  progress.percentage = validLessonIds.length
    ? Math.round((progress.completedLessons.length / validLessonIds.length) * 100)
    : 0;
  await progress.save();

  const courseQuizzes = await Quiz.find({ courseId }).select('_id');
  let hasPassedAllQuizzes = true;

  for (const quiz of courseQuizzes) {
    const passedAttemptExists = await QuizAttempt.exists({
      studentId,
      quizId: quiz._id,
      passed: true,
    });

    if (!passedAttemptExists) {
      hasPassedAllQuizzes = false;
      break;
    }
  }

  const courseCompleted = validLessonIds.length > 0
    && progress.percentage === 100
    && hasPassedAllQuizzes;

  if (courseCompleted) {
    await Enrollment.updateOne(
      { studentId, courseId },
      { completionStatus: 'completed', completedAt: new Date() }
    );
    await Certificate.findOneAndUpdate(
      { studentId, courseId },
      {
        $setOnInsert: {
          certificateId: `CERT-${crypto.randomBytes(5).toString('hex').toUpperCase()}`,
          issuedAt: new Date(),
        },
      },
      { upsert: true }
    );
  }

  return progress.percentage;
};
