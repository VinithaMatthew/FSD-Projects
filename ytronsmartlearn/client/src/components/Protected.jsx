import { Link, Navigate } from 'react-router-dom';
import { useAuth, dashboard} from '../context/AuthContext';

export function Protected({ children, roles, loginPath = '/login' }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="Loading">Loading…</p>;
  }

  if (!user) {
    return <Navigate to={loginPath} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={dashboard(user.role)} replace />;
  }

  return children;
}

export const ProgressBar = ({ value }) => (
  <div className="ProgressBar">
    <i style={{ width: `${value}%` }} />
  </div>
);

export const message = ({ error, ok }) => {
  if (error) {
    return <p className="errorAlert">{error}</p>;
  }

  if (ok) {
    return <p className="alert ok">{ok}</p>;
  }

  return null;
};

export function CourseCard({ course }) {
  return (
    <Link to={`/courses/${course._id}`} className="course-card">
      <div
        className="thumb"
        style={
          course.thumbnailUrl
            ? { backgroundImage: `url(${course.thumbnailUrl})` }
            : undefined
        }
      >
        {!course.thumbnailUrl && <span>{course.title.slice(0, 2)}</span>}
      </div>

      <div className="body">
        <span className="tag">
          {course.categoryId?.name || 'General'} · {course.level}
        </span>

        <h3>{course.title}</h3>
        <p className="muted clamp">{course.description}</p>

        <div className="row between">
          <small>{course.instructorId?.name}</small>
          <strong>{course.price > 0 ? `₹${course.price}` : 'Free'}</strong>
        </div>
      </div>
    </Link>
  );
}