import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { failedMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { CourseCard, message as Message } from '../components/Protected';
import './Courses.css';

import htmlImage from '../assets/course_logo/html.jpg';
import javascriptImage from '../assets/course_logo/javascript.jpg';
import nodeImage from '../assets/course_logo/nodejs.jpg';
import mongoImage from '../assets/course_logo/mongodb.jpg';

export function Courses() {
  const [publishedCourses, setPublishedCourses] = useState([]);
  const [fetchError, setFetchError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [searchText, setSearchText] = useState('');

  const previewCourses = [
    {
      title: 'HTML Fundamentals',
      description: 'Learn the building blocks of accessible web pages.',
      level: 'Beginner',
      image: htmlImage,
    },
    {
      title: 'JavaScript Essentials',
      description: 'Explore variables, functions, and interactive web experiences.',
      level: 'Beginner',
      image: javascriptImage,
    },
    {
      title: 'Node.js Backend Development',
      description: 'Learn to build server-side applications and APIs.',
      level: 'Intermediate',
      image: nodeImage,
    },
    {
      title: 'MongoDB Basics',
      description: 'Discover how to store and query data with MongoDB.',
      level: 'Beginner',
      image: mongoImage,
    },
  ];

  useEffect(() => {
    let cancelled = false;

    setFetchError('');
    setIsLoading(true);

    api
      .get('/courses', {
        params: { q: searchText, limit: 24 },
      })
      .then((response) => {
        if (!cancelled) {
          setPublishedCourses(response.data.courses);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setFetchError(failedMessage(error));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [searchText]);

  const filteredPreviews = previewCourses.filter((item) =>
    item.title.toLowerCase().includes(searchText.trim().toLowerCase())
  );

  return (
    <>
      <h2>Courses Details</h2>

      <div className="row course-filters">
        <input
          className="course-search"
          placeholder="Search courses"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
        />
      </div>

      {isLoading ? (
        <p className="muted" role="status">Loading published courses...</p>
      ) : fetchError ? (
        <Message error={fetchError} />
      ) : publishedCourses.length > 0 ? (
        <div className="grid">
          {publishedCourses.map((item) => (
            <CourseCard key={item._id} course={item} />
          ))}
        </div>
      ) : (
        <p className="muted">No published courses match your search.</p>
      )}

      <section className="course-examples">
        <h2>Courses Available</h2>
        <p className="muted">These are previews, not available for enrollment.</p>

        {searchText.trim() && (
          <p>
            {filteredPreviews.length > 0
              ? `${filteredPreviews.length} example ${
                  filteredPreviews.length === 1 ? 'match' : 'matches'
                } found.`
              : 'No example courses match your filters.'}
          </p>
        )}

        {filteredPreviews.length > 0 && (
          <div className="grid">
            {filteredPreviews.map((item) => (
              <article className="card course-example" key={item.title}>
                <img src={item.image} alt="" />

                <div className="course-example-content">
                  <span className="tag">{item.level}</span>
                  <h3>{item.title}</h3>
                  <p className="muted">{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [details, setDetails] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/courses/${id}`)
      .then((response) => setDetails(response.data))
      .catch((requestError) => setError(failedMessage(requestError)));
  }, [id]);

  if (error) return <Message error={error} />;
  if (!details) return <p className="loading">Loading…</p>;

  const { course, modules, enrolled } = details;

  const handleEnroll = async () => {
    if (!user) return navigate('/login');

    try {
      await api.post('/enrollments', { courseId: id });
      navigate(`/learn/${id}`);
    } catch (requestError) {
      setError(failedMessage(requestError));
    }
  };

  const totalLessons = modules.reduce(
    (total, module) => total + module.lessons.length,
    0
  );

  return (
    <div className="course-details">
      <div className="course-card">
        <span className="course-detail-category">
          {course.categoryId?.name} · {course.level}
        </span>

        <h1>{course.title}</h1>
        <p>{course.description}</p>

        <p className="course-detail-meta">
          By {course.instructorId?.name} · {totalLessons} lessons ·{' '}
          {course.enrollmentCount} enrolled ·{' '}
          {course.price > 0 ? `₹${course.price}` : 'Free'}
        </p>

        {user?.role === 'student' || !user ? (
          enrolled ? (
            <Link className="course-detail-button" to={`/learn/${id}`}>
              Continue learning
            </Link>
          ) : (
            <button className="course-detail-button" onClick={handleEnroll}>
              Enroll now
            </button>
          )
        ) : (
          <Link className="course-detail-button" to={`/learn/${id}`}>
            Preview as {user.role}
          </Link>
        )}
      </div>

      <h2>What you will learn</h2>

      {modules.map((module) => (
        <div className="course-card" key={module._id}>
          <h3>{module.title}</h3>

          {module.lessons.map((lesson) => (
            <div className="course-detail-lesson" key={lesson._id}>
              • {lesson.title}
              {lesson.duration ? ` (${lesson.duration} min)` : ''}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}