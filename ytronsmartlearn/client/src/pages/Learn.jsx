import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { failedMessage } from '../services/api';
import { ProgressBar, message as Message } from '../components/Protected';
import './Learn.css';

function getYouTubeEmbedUrl(videoUrl) {
  const match = videoUrl?.match(/(?:youtu\.be\/|v=)([\w-]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

export default function Learn() {
  const { id: courseId } = useParams();
  const [courseData, setCourseData] = useState(null);
  const [selectedLessonId, setSelectedLessonId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/courses/${courseId}/learn`)
      .then((response) => {
        const nextCourseData = response.data;
        const courseLessons = nextCourseData.modules.flatMap((module) => module.lessons);
        const initialLessonId = nextCourseData.progress?.lastLesson || courseLessons[0]?._id;

        setCourseData(nextCourseData);
        setSelectedLessonId(initialLessonId);
        setError('');
      })
      .catch((requestError) => setError(failedMessage(requestError)));
  }, [courseId]);

  const lessons = useMemo(
    () => courseData?.modules.flatMap((module) => module.lessons) || [],
    [courseData]
  );

  if (error && !courseData) {
    return (
      <>
        <Message error={error} />
        <Link className="btn" to={`/courses/${courseId}`}>View course page</Link>
      </>
    );
  }

  if (!courseData) return <p className="muted">Loading…</p>;

  const selectedLessonIndex = lessons.findIndex(
    (lesson) => lesson._id === selectedLessonId
  );
  const selectedLesson = lessons[selectedLessonIndex];
  const completedLessonIds = new Set(
    (courseData.progress?.completedLessons || []).map(String)
  );
  const selectedLessonCompleted = selectedLesson
    && completedLessonIds.has(selectedLesson._id);
  const isStudent = Boolean(courseData.progress);
  const videoEmbedUrl = getYouTubeEmbedUrl(selectedLesson?.videoUrl);

  const toggleSelectedLessonCompletion = async () => {
    if (!selectedLesson) return;

    try {
      const response = await api.put(`/progress/${courseId}`, {
        lessonId: selectedLesson._id,
        completed: !selectedLessonCompleted,
      });

      setCourseData((currentData) => ({
        ...currentData,
        progress: response.data.progress,
        certificate: response.data.certificate,
      }));
      setError('');
    } catch (requestError) {
      setError(failedMessage(requestError));
    }
  };

  const openLesson = (lessonIndex) => {
    const nextLesson = lessons[lessonIndex];
    if (!nextLesson) return;

    setSelectedLessonId(nextLesson._id);

    if (isStudent) {
      api.put(`/progress/${courseId}`, {
        lessonId: nextLesson._id,
        completed: completedLessonIds.has(nextLesson._id),
      }).catch(() => {});
    }
  };

  return (
    <div className="learn-page">
      <header className="learn-course-header">
        <div>
          <span className="learn-eyebrow">Learning workspace</span>
          <h1>{courseData.course.title}</h1>
          <p>Continue at your pace and keep your progress in one place.</p>
        </div>
        {isStudent && (
          <div className="learn-progress-summary">
            <strong>{courseData.progress.percentage}%</strong>
            <span>Course complete</span>
          </div>
        )}
      </header>

      <div className="learn">
        <aside className="card side learn-sidebar">
          <div className="learn-sidebar-heading">
            <div>
              <span className="learn-eyebrow">Course content</span>
              <h3>Curriculum</h3>
            </div>
            <span>{lessons.length} lessons</span>
          </div>

          {isStudent && (
            <div className="learn-progress">
              <div className="row between">
                <small>{courseData.progress.percentage}% complete</small>
                <small>{completedLessonIds.size}/{lessons.length}</small>
              </div>
              <ProgressBar value={courseData.progress.percentage} />
            </div>
          )}

          <div className="learn-module-list">
            {courseData.modules.map((module, moduleIndex) => (
              <section className="learn-module" key={module._id}>
                <h4><span>{moduleIndex + 1}</span>{module.title}</h4>
                {module.lessons.length ? module.lessons.map((moduleLesson) => (
                  <button
                    key={moduleLesson._id}
                    className={`lesson-link ${moduleLesson._id === selectedLessonId ? 'on' : ''}`}
                    onClick={() => openLesson(lessons.findIndex((lesson) => lesson._id === moduleLesson._id))}
                  >
                    <span className={`lesson-status ${completedLessonIds.has(moduleLesson._id) ? 'done' : ''}`}>
                      {completedLessonIds.has(moduleLesson._id) ? '✓' : ''}
                    </span>
                    <span>{moduleLesson.title}</span>
                  </button>
                )) : <p className="learn-module-empty">No lessons added yet</p>}
              </section>
            ))}
          </div>

          {courseData.quizzes.length > 0 && (
            <section className="learn-module learn-quizzes">
              <h4>Knowledge checks</h4>
              {courseData.quizzes.map((quiz) => (
                <Link key={quiz._id} className="lesson-link" to={`/quiz/${quiz._id}`}>
                  <span className="lesson-status quiz-mark">?</span>
                  <span>{quiz.title}</span>
                </Link>
              ))}
            </section>
          )}

          {courseData.certificate && (
            <Link className="btn mint learn-certificate" to={`/certificate/${courseId}`}>
              View certificate
            </Link>
          )}
        </aside>

        <main className="learn-main">
          <Message error={error} />
          {!selectedLesson ? (
            <div className="card learn-empty">
              <div className="learn-empty-mark">＋</div>
              <h2>Lessons are on the way</h2>
              <p>The instructor has not added any lessons to this course yet.</p>
              <Link className="btn ghost" to="/my-courses">Back to my courses</Link>
            </div>
          ) : (
            <article className="card learn-lesson">
              <div className="learn-lesson-heading">
                <div>
                  <span className="learn-eyebrow">Lesson {selectedLessonIndex + 1} of {lessons.length}</span>
                  <h2>{selectedLesson.title}</h2>
                </div>
                {selectedLesson.duration > 0 && (
                  <span className="learn-duration">{selectedLesson.duration} min</span>
                )}
              </div>

              {videoEmbedUrl ? (
                <div className="learn-video">
                  <iframe title={selectedLesson.title} src={videoEmbedUrl} allowFullScreen />
                </div>
              ) : selectedLesson.videoUrl && (
                <a className="btn ghost sm" href={selectedLesson.videoUrl} target="_blank" rel="noreferrer">Open video</a>
              )}

              <div className="lesson-text">
                {selectedLesson.content || 'This lesson does not include written content yet.'}
              </div>

              {selectedLesson.resourceUrl && (
                <a className="learn-resource" href={selectedLesson.resourceUrl} target="_blank" rel="noreferrer">
                  <span>Download lesson resource</span>
                  <small>Open the supporting material</small>
                </a>
              )}

              <div className="learn-actions">
                <button
                  className="btn ghost"
                  disabled={selectedLessonIndex <= 0}
                  onClick={() => openLesson(selectedLessonIndex - 1)}
                >
                  Previous lesson
                </button>
                {isStudent && (
                  <button
                    className={`btn ${selectedLessonCompleted ? 'ghost completed' : 'mint'}`}
                    onClick={toggleSelectedLessonCompletion}
                  >
                    {selectedLessonCompleted ? 'Completed — undo' : 'Mark as complete'}
                  </button>
                )}
                <button
                  className="btn"
                  disabled={selectedLessonIndex >= lessons.length - 1}
                  onClick={() => openLesson(selectedLessonIndex + 1)}
                >
                  Next lesson
                </button>
              </div>
            </article>
          )}
        </main>
      </div>
    </div>
  );
}
