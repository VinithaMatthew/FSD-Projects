import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { failedMessage } from '../services/api';
import { prepareQuizQuestions } from '../services/quiz';
import { message as Message } from '../components/Protected';
import { useAuth } from '../context/AuthContext';
import './Instructor.css';

export function InstructorDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [courseList, setCourseList] = useState(null);
  const [studentDetails, setStudentDetails] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const loadCourses = useCallback(async () => {
    try {
      const response = await api.get('/instructor/courses');
      setCourseList(response.data.courses);
      setErrorMessage('');
    } catch (error) {
      setErrorMessage(failedMessage(error));
      setCourseList((currentCourses) => currentCourses ?? []);
    }
  }, []);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const changeStatus = async (course, nextStatus) => {
    try {
      await api.put(`/courses/${course._id}`, { status: nextStatus });
      await loadCourses();
    } catch (error) {
      setErrorMessage(failedMessage(error));
    }
  };

  const deleteCourse = async (course) => {
    if (!confirm(`Delete "${course.title}" and all data?`)) return;

    try {
      await api.delete(`/courses/${course._id}`);
      await loadCourses();
    } catch (error) {
      setErrorMessage(failedMessage(error));
    }
  };

  const loadStudents = async (course) => {
    try {
      const response = await api.get(
        `/instructor/courses/${course._id}/students`
      );
      setStudentDetails({
        title: course.title,
        list: response.data.students,
      });
    } catch (error) {
      setErrorMessage(failedMessage(error));
    }
  };

  if (!courseList) return <p className="loading">Loading…</p>;

  const publishedCount = courseList.filter(
    (course) => course.status === 'published'
  ).length;
  const studentCount = courseList.reduce(
    (total, course) => total + (course.enrollmentCount || 0),
    0
  );

  return (
    <section className="instructor-dashboard">
      <header className="instructor-dashboard-heading">
        <div>
          <span className="instructor-dashboard-eyebrow">TEACHING SPACE</span>
          <h1>Instructor dashboard</h1>
          <p>Manage your courses and track learner activity.</p>
        </div>

        <div className="instructor-dashboard-header-actions">
          <Link className="instructor-dashboard-create" to="/instructor/create-course">
            <span aria-hidden="true">＋</span>
            Create a course
          </Link>
          <button
            className="instructor-dashboard-logout"
            onClick={() => {
              logout();
              navigate(user?.role === 'admin' ? '/admin/login' : '/login', {
                replace: true,
              });
            }}
          >
            Log out
          </button>
        </div>
      </header>

      <section className="instructor-dashboard-stats" aria-label="Course overview">
        <article className="instructor-dashboard-stat">
          <span className="instructor-dashboard-stat-icon" aria-hidden="true">▤</span>
          <div>
            <strong>{courseList.length}</strong>
            <span>Total courses</span>
          </div>
        </article>
        <article className="instructor-dashboard-stat">
          <span className="instructor-dashboard-stat-icon published" aria-hidden="true">✓</span>
          <div>
            <strong>{publishedCount}</strong>
            <span>Published courses</span>
          </div>
        </article>
        <article className="instructor-dashboard-stat">
          <span className="instructor-dashboard-stat-icon students" aria-hidden="true">♙</span>
          <div>
            <strong>{studentCount}</strong>
            <span>Total students</span>
          </div>
        </article>
      </section>

      <Message error={errorMessage} />

      <section className="instructor-dashboard-courses">
        <div className="instructor-dashboard-section-heading">
          <div>
            <span className="instructor-dashboard-eyebrow">COURSE LIBRARY</span>
            <h2>Your courses</h2>
          </div>
          <span className="instructor-dashboard-course-count">
            {courseList.length} {courseList.length === 1 ? 'course' : 'courses'}
          </span>
        </div>

        {courseList.length ? (
          <div className="instructor-dashboard-course-grid">
            {courseList.map((course) => (
              <article className="instructor-dashboard-course" key={course._id}>
                <div
                  className="instructor-dashboard-course-cover"
                  style={course.thumbnailUrl
                    ? { backgroundImage: `url("${course.thumbnailUrl}")` }
                    : undefined}
                >
                  {!course.thumbnailUrl && (
                    <span aria-hidden="true">
                      {course.title?.slice(0, 1).toUpperCase() || 'C'}
                    </span>
                  )}
                  <span className={`instructor-dashboard-status ${course.status}`}>
                    <i aria-hidden="true" />
                    {course.status}
                  </span>
                </div>

                <div className="instructor-dashboard-course-body">
                  <div className="instructor-dashboard-course-meta">
                    <span>{course.categoryId?.name || 'General'}</span>
                    <span>{course.level || 'All levels'}</span>
                  </div>
                  <h3>{course.title}</h3>
                  <p className="instructor-dashboard-course-description">
                    {course.description || 'Add a description to tell students about this course.'}
                  </p>

                  <div className="instructor-dashboard-course-enrollment">
                    <span aria-hidden="true">♙</span>
                    <strong>{course.enrollmentCount || 0}</strong>
                    <span>
                      {(course.enrollmentCount || 0) === 1
                        ? 'student enrolled'
                        : 'students enrolled'}
                    </span>
                  </div>

                  <div className="instructor-dashboard-course-actions">
                    <Link
                      className="instructor-dashboard-manage"
                      to={`/instructor/courses/${course._id}/content`}
                    >
                      Manage course <span aria-hidden="true">→</span>
                    </Link>
                    <Link
                      className="instructor-dashboard-icon-action"
                      to={`/instructor/courses/${course._id}/edit`}
                      aria-label={`Edit ${course.title}`}
                      title="Edit course"
                    >
                      ✎
                    </Link>
                    <button
                      className="instructor-dashboard-icon-action"
                      onClick={() => loadStudents(course)}
                      aria-label={`View students in ${course.title}`}
                      title="View students"
                    >
                      ♙
                    </button>
                  </div>

                  <div className="instructor-dashboard-course-footer">
                    <button
                      className="instructor-dashboard-status-action"
                      onClick={() =>
                        changeStatus(
                          course,
                          course.status === 'published' ? 'unpublished' : 'published'
                        )
                      }
                    >
                      {course.status === 'published' ? 'Unpublish course' : 'Publish course'}
                    </button>
                    <button
                      className="instructor-dashboard-delete"
                      onClick={() => deleteCourse(course)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="instructor-dashboard-empty">
            <span aria-hidden="true">▤</span>
            <h3>Your course library is empty</h3>
            <p>Create a course to start adding lessons and welcoming students.</p>
            <Link className="instructor-dashboard-create" to="/instructor/create-course">
              <span aria-hidden="true">＋</span>
              Create your first course
            </Link>
          </div>
        )}
      </section>

      {studentDetails && (
        <section className="instructor-dashboard-students">
          <div className="instructor-dashboard-students-heading">
            <div>
              <span className="instructor-dashboard-eyebrow">ENROLLMENT</span>
              <h2>Students in {studentDetails.title}</h2>
            </div>
            <button
              className="instructor-dashboard-close"
              onClick={() => setStudentDetails(null)}
            >
              Close
            </button>
          </div>

          {studentDetails.list.length ? (
            <div className="instructor-dashboard-students-table">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Progress</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {studentDetails.list.map((student) => (
                    <tr key={student._id}>
                      <td>{student.studentId.name}</td>
                      <td>{student.studentId.email}</td>
                      <td>{student.percentage}%</td>
                      <td>{student.completionStatus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="muted">No students enrolled yet.</p>
          )}
        </section>
      )}
    </section>
  );
}

export function CourseForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    categoryId: '',
    level: 'beginner',
    price: 0,
    thumbnailUrl: '',
  });
  const [categories, setCategories] = useState([]);
  const [feedback, setFeedback] = useState({});

  useEffect(() => {
    api.get('/categories').then((response) => {
      setCategories(response.data.categories);
    });

    if (id) {
      api.get(`/courses/${id}`).then((response) => {
        const course = response.data.course;

        setCourseForm({
          title: course.title,
          description: course.description,
          categoryId: course.categoryId?._id || '',
          level: course.level,
          price: course.price,
          thumbnailUrl: course.thumbnailUrl || '',
        });
      });
    }
  }, [id]);

  const updateField = (field) => (event) => {
    setCourseForm({ ...courseForm, [field]: event.target.value });
  };

  const uploadCourseThumbnail = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append('file', file);
    setFeedback({ ok: 'Uploading…' });

    try {
      const response = await api.post('/upload', uploadData);
      setCourseForm((current) => ({
        ...current,
        thumbnailUrl: response.data.url,
      }));
      setFeedback({ ok: 'Course cover image uploaded.' });
    } catch (error) {
      setFeedback({ error: failedMessage(error) });
    }
  };

  const saveCourse = async (event) => {
    event.preventDefault();

    try {
      const courseData = {
        ...courseForm,
        price: Number(courseForm.price) || 0,
        categoryId: courseForm.categoryId || undefined,
      };

      const response = id
        ? await api.put(`/courses/${id}`, courseData)
        : await api.post('/courses', courseData);

      navigate(`/instructor/courses/${response.data.course._id}/content`);
    } catch (error) {
      setFeedback({ error: failedMessage(error) });
    }
  };

  return (
    <div className="instructor-course-page">
      <div className="instructor-course-topbar">
        <Link className="instructor-course-back" to="/instructor">← Dashboard</Link>
        <span className="instructor-course-step">COURSE BUILDER <i /> STEP 1 OF 2</span>
      </div>

      <header className="instructor-course-heading">
        <span className="instructor-course-eyebrow">{id ? 'UPDATE YOUR COURSE' : 'YOUR NEXT CLASS STARTS HERE'}</span>
        <h1>{id ? 'Shape your course' : 'Create something worth learning'}</h1>
        <p>Start with the essentials. You can add your curriculum and quizzes in the next step.</p>
      </header>

      <div className="instructor-course-builder">
        <form className="instructor-course-form" onSubmit={saveCourse}>
          <section className="instructor-course-section">
            <div className="instructor-course-section-heading">
              <span className="instructor-course-section-number">01</span>
              <div><h2>Course basics</h2><p>Give learners a clear first impression.</p></div>
            </div>
            <Message {...feedback} />
            <div className="instructor-course-field">
              <label htmlFor="course-title">Course title <span>Required</span></label>
              <input id="course-title" required value={courseForm.title} onChange={updateField('title')} placeholder="e.g. Design your first mobile app" />
              <small>A specific title helps the right students find your course.</small>
            </div>
            <div className="instructor-course-field">
              <label htmlFor="course-description">Course description <span>Required</span></label>
              <textarea id="course-description" required value={courseForm.description} onChange={updateField('description')} placeholder="What will students learn? Who is this course for?" rows={5} />
            </div>
          </section>

          <section className="instructor-course-section">
            <div className="instructor-course-section-heading">
              <span className="instructor-course-section-number">02</span>
              <div><h2>Course setup</h2><p>Help students understand the level and format.</p></div>
            </div>
            <div className="instructor-course-grid">
              <div className="instructor-course-field">
                <label htmlFor="course-category">Category</label>
                <select id="course-category" value={courseForm.categoryId} onChange={updateField('categoryId')}>
                  <option value="">Choose a category</option>
                  {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
                </select>
              </div>
              <div className="instructor-course-field">
                <label htmlFor="course-level">Difficulty</label>
                <select id="course-level" value={courseForm.level} onChange={updateField('level')}>
                  <option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
                </select>
              </div>
              <div className="instructor-course-field">
                <label htmlFor="course-price">Price</label>
                <div className="instructor-course-price-input"><span>₹</span><input id="course-price" type="number" min="0" value={courseForm.price} onChange={updateField('price')} /></div>
                <small>Set to 0 to offer it for free.</small>
              </div>
            </div>
          </section>

          <section className="instructor-course-section instructor-course-image-section">
            <div className="instructor-course-section-heading">
              <span className="instructor-course-section-number">03</span>
              <div><h2>Course cover</h2><p>Add an image that gives your course its own identity.</p></div>
            </div>
            <label className="instructor-course-upload" htmlFor="course-thumbnail">
              {courseForm.thumbnailUrl ? <img src={courseForm.thumbnailUrl} alt="Course cover preview" /> : <span className="instructor-course-upload-icon" aria-hidden="true">＋</span>}
              <span className="instructor-course-upload-copy">
                <strong>{courseForm.thumbnailUrl ? 'Choose a different image' : 'Choose a cover image'}</strong>
                <small>JPG, PNG or WEBP · Landscape images work best</small>
              </span>
              <span className="instructor-course-upload-button">Browse files</span>
              <input id="course-thumbnail" type="file" accept="image/*" onChange={uploadCourseThumbnail} />
            </label>
          </section>

          <div className="instructor-course-actions">
            <Link to="/instructor">Cancel</Link>
            <button type="submit" className="btn">Save and add content <span aria-hidden="true">→</span></button>
          </div>
        </form>

        <aside className="instructor-course-preview">
          <div className="instructor-course-preview-top"><span>STUDENT PREVIEW</span><span className="instructor-course-live-dot" /></div>
          <div className="instructor-course-preview-image" style={courseForm.thumbnailUrl ? { backgroundImage: `url("${courseForm.thumbnailUrl}")` } : undefined}>
            {!courseForm.thumbnailUrl && <span>YOUR COVER IMAGE</span>}
          </div>
          <div className="instructor-course-preview-body">
            <div className="instructor-course-preview-tags">
              <span>{categories.find((category) => category._id === courseForm.categoryId)?.name || 'Course category'}</span>
              <span>{courseForm.level}</span>
            </div>
            <h3>{courseForm.title || 'Your course title'}</h3>
            <p>{courseForm.description || 'Your course description will appear here. Tell students what they will take away from this class.'}</p>
            <div className="instructor-course-preview-footer"><span>Ytron SmartLearn</span><strong>{Number(courseForm.price) > 0 ? `₹${Number(courseForm.price).toLocaleString('en-IN')}` : 'Free'}</strong></div>
          </div>
          <div className="instructor-course-tip"><span aria-hidden="true">✦</span><p><strong>A quick tip</strong> Clear outcomes and a strong cover image help students choose with confidence.</p></div>
        </aside>
      </div>
    </div>
  );
}

const emptyLesson = {
  title: '',
  content: '',
  videoUrl: '',
  resourceUrl: '',
  duration: 5,
};

export function ContentManager() {
  const { id } = useParams();

  const [courseData, setCourseData] = useState(null);
  const [quizList, setQuizList] = useState([]);
  const [moduleTitle, setModuleTitle] = useState('');
  const [feedback, setFeedback] = useState({});
  const [lessonForm, setLessonForm] = useState(null);
  const [quizForm, setQuizForm] = useState({
    title: '',
    passMark: 60,
    questions: [
      { question: '', options: ['', '', '', ''], correctIndex: 0 },
    ],
  });

  const loadContent = useCallback(async () => {
    const courseResponse = await api.get(`/courses/${id}/learn`);
    setCourseData(courseResponse.data);

    const quizResponse = await api.get(`/quizzes/course/${id}`);
    setQuizList(quizResponse.data.quizzes);
  }, [id]);

  useEffect(() => {
    loadContent().catch((error) => {
      setFeedback({ error: failedMessage(error) });
    });
  }, [loadContent]);

  const runAction = async (action, successMessage) => {
    try {
      await action();
      setFeedback(successMessage ? { ok: successMessage } : {});
      await loadContent();
    } catch (error) {
      setFeedback({ error: failedMessage(error) });
    }
  };

  const saveLesson = (event) => {
    event.preventDefault();

    const { moduleId, lessonId, ...lessonData } = lessonForm;

    runAction(
      () =>
        lessonId
          ? api.put(`/lessons/${lessonId}`, lessonData)
          : api.post(`/modules/${moduleId}/lessons`, lessonData),
      'Lesson saved'
    ).then(() => setLessonForm(null));
  };

  const uploadResource = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append('file', file);

    try {
      const response = await api.post('/upload', uploadData);
      setLessonForm((current) => ({
        ...current,
        resourceUrl: response.data.url,
      }));
      setFeedback({ ok: 'Resource uploaded' });
    } catch (error) {
      setFeedback({ error: failedMessage(error) });
    }
  };

  const updateQuestion = (questionIndex, changes) => {
    setQuizForm({
      ...quizForm,
      questions: quizForm.questions.map((question, index) =>
        index === questionIndex ? { ...question, ...changes } : question
      ),
    });
  };

  if (!courseData) {
    return (
      <>
        <Message {...feedback} />
        <p className="muted">Loading…</p>
      </>
    );
  }

  return (
    <div className="stack">
      <div className="row between">
        <h1>{courseData.course.title}: content</h1>
        <Link className="btn ghost" style={{ color: 'var(--ink)' }} to="/instructor">
          Back
        </Link>
      </div>

      <Message {...feedback} />

      <div className="card row">
        <input
          style={{ maxWidth: 300 }}
          placeholder="New module title"
          value={moduleTitle}
          onChange={(event) => setModuleTitle(event.target.value)}
        />
        <button
          className="btn"
          disabled={!moduleTitle}
          onClick={() =>
            runAction(
              () =>
                api.post(`/courses/${id}/modules`, { title: moduleTitle })
                  .then(() => setModuleTitle('')),
              'Module added'
            )
          }
        >
          Add module
        </button>
      </div>

      {courseData.modules.map((module) => (
        <div className="card" key={module._id}>
          <div className="row between">
            <h3>{module.title}</h3>
            <div className="row">
              <button
                className="btn sm"
                onClick={() =>
                  setLessonForm({ ...emptyLesson, moduleId: module._id })
                }
              >
                Add lesson
              </button>
              <button
                className="btn sm danger"
                onClick={() =>
                  confirm('Delete module and its lessons?') &&
                  runAction(() => api.delete(`/modules/${module._id}`))
                }
              >
                Delete
              </button>
            </div>
          </div>

          {module.lessons.map((lesson) => (
            <div key={lesson._id} className="row between">
              <span>{lesson.title}</span>
              <span className="row">
                <button
                  className="btn sm ghost"
                  style={{ color: 'var(--ink)' }}
                  onClick={() =>
                    setLessonForm({ ...lesson, lessonId: lesson._id })
                  }
                >
                  Edit
                </button>
                <button
                  className="btn sm danger"
                  onClick={() => runAction(() => api.delete(`/lessons/${lesson._id}`))}
                >
                  Remove
                </button>
              </span>
            </div>
          ))}
        </div>
      ))}

      {lessonForm && (
        <form className="card stack" onSubmit={saveLesson}>
          <h3>{lessonForm.lessonId ? 'Edit lesson' : 'New lesson'}</h3>

          <div>
            <label>Title</label>
            <input
              required
              value={lessonForm.title}
              onChange={(event) =>
                setLessonForm({ ...lessonForm, title: event.target.value })
              }
            />
          </div>
          <div>
            <label>Content (the AI assistant also reads this)</label>
            <textarea
              value={lessonForm.content || ''}
              onChange={(event) =>
                setLessonForm({ ...lessonForm, content: event.target.value })
              }
            />
          </div>
          <div>
            <label>Video URL (YouTube)</label>
            <input
              value={lessonForm.videoUrl || ''}
              onChange={(event) =>
                setLessonForm({ ...lessonForm, videoUrl: event.target.value })
              }
            />
          </div>
          <div>
            <label>Resource file</label>
            <input type="file" onChange={uploadResource} />
            {lessonForm.resourceUrl && (
              <small className="muted">{lessonForm.resourceUrl}</small>
            )}
          </div>
          <div className="row">
            <button className="btn">Save lesson</button>
            <button
              type="button"
              className="btn ghost"
              style={{ color: 'var(--ink)' }}
              onClick={() => setLessonForm(null)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <section className="instructor-quiz-workspace">
        <div className="instructor-quiz-heading">
          <div>
            <span className="instructor-quiz-eyebrow">CHECK UNDERSTANDING</span>
            <h2>Quizzes</h2>
            <p>Build quick knowledge checks to help students remember what they learn.</p>
          </div>
          <div className="instructor-quiz-count"><strong>{quizList.length}</strong><span>{quizList.length === 1 ? 'quiz' : 'quizzes'}</span></div>
        </div>

        {quizList.length > 0 ? (
          <div className="instructor-quiz-list">
            {quizList.map((quiz, quizIndex) => (
              <article className="instructor-quiz-card" key={quiz._id}>
                <span className="instructor-quiz-card-mark" aria-hidden="true">Q{String(quizIndex + 1).padStart(2, '0')}</span>
                <div className="instructor-quiz-card-copy">
                  <h3>{quiz.title}</h3>
                  <p>{quiz.questions.length} {quiz.questions.length === 1 ? 'question' : 'questions'} <i /> Passing score {quiz.passMark}%</p>
                </div>
                <button
                  className="instructor-quiz-delete"
                  aria-label={`Delete ${quiz.title}`}
                  onClick={() => runAction(() => api.delete(`/quizzes/${quiz._id}`))}
                >
                  Delete
                </button>
              </article>
            ))}
          </div>
        ) : (
          <div className="instructor-quiz-empty"><span aria-hidden="true">?</span><div><strong>No quizzes yet</strong><p>Add a quiz below to give students a way to check their progress.</p></div></div>
        )}

        <div className="instructor-quiz-editor">
          <div className="instructor-quiz-editor-heading">
            <span className="instructor-quiz-editor-icon" aria-hidden="true">＋</span>
            <div><h3>Create a quiz</h3><p>Set the pass mark, write your questions, and mark the correct answers.</p></div>
          </div>

          <div className="instructor-quiz-settings">
            <div className="instructor-quiz-field instructor-quiz-title-field">
              <label htmlFor="new-quiz-title">Quiz title</label>
              <input
                id="new-quiz-title"
                placeholder="e.g. Module 1 knowledge check"
                value={quizForm.title}
                onChange={(event) => setQuizForm({ ...quizForm, title: event.target.value })}
              />
            </div>
            <div className="instructor-quiz-field instructor-quiz-pass-field">
              <label htmlFor="new-quiz-pass-mark">Passing score</label>
              <div><input
                id="new-quiz-pass-mark"
                type="number"
                min="1"
                max="100"
                value={quizForm.passMark}
                onChange={(event) => setQuizForm({ ...quizForm, passMark: +event.target.value })}
              /><span>%</span></div>
            </div>
          </div>

          <div className="instructor-quiz-question-list">
            {quizForm.questions.map((question, questionIndex) => (
              <fieldset className="instructor-quiz-question" key={questionIndex}>
                <legend><span>{String(questionIndex + 1).padStart(2, '0')}</span> Question {questionIndex + 1}</legend>
                <input
                  className="instructor-quiz-question-prompt"
                  aria-label={`Question ${questionIndex + 1} text`}
                  placeholder="Write your question…"
                  value={question.question}
                  onChange={(event) => updateQuestion(questionIndex, { question: event.target.value })}
                />
                <div className="instructor-quiz-options">
                  {question.options.map((option, optionIndex) => (
                    <div className={`instructor-quiz-option ${question.correctIndex === optionIndex ? 'is-answer' : ''}`} key={optionIndex}>
                      <span className="instructor-quiz-option-letter">{String.fromCharCode(65 + optionIndex)}</span>
                      <input
                        type="radio"
                        name={`correct-answer-${questionIndex}`}
                        checked={question.correctIndex === optionIndex}
                        onChange={() => updateQuestion(questionIndex, { correctIndex: optionIndex })}
                        aria-label={`Mark option ${optionIndex + 1} as correct`}
                      />
                      <input
                        className="instructor-quiz-option-input"
                        aria-label={`Option ${optionIndex + 1}`}
                        placeholder={`Answer option ${optionIndex + 1}`}
                        value={option}
                        onChange={(event) => updateQuestion(questionIndex, {
                          options: question.options.map((currentOption, index) => index === optionIndex ? event.target.value : currentOption),
                        })}
                      />
                      <span className="instructor-quiz-correct-indicator">✓</span>
                    </div>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>

          <div className="instructor-quiz-editor-footer">
            <small>Select the circle beside an option to mark it as the correct answer.</small>
            <div>
              <button
                className="instructor-quiz-add-question"
                onClick={() => setQuizForm({
                  ...quizForm,
                  questions: [...quizForm.questions, { question: '', options: ['', '', '', ''], correctIndex: 0 }],
                })}
              >
                <span aria-hidden="true">＋</span> Add question
              </button>
              <button
                className="btn"
                disabled={!quizForm.title}
                onClick={() => runAction(async () => {
                  await api.post('/quizzes', {
                    courseId: id,
                    ...quizForm,
                    questions: prepareQuizQuestions(quizForm.questions),
                  });
                  setQuizForm({ title: '', passMark: 60, questions: [{ question: '', options: ['', '', '', ''], correctIndex: 0 }] });
                }, 'Quiz created')}
              >
                Save quiz <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
