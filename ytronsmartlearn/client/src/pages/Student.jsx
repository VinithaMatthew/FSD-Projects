import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useParams } from 'react-router-dom';
import api, { failedMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ProgressBar, message as Message } from '../components/Protected';
import './Student.css';

export function StudentLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Shared pages can also be opened by instructors and admins.
  if (!user || user.role !== 'student') return <Outlet />;

  const initial = user.name?.trim().charAt(0).toUpperCase() || 'S';

  return (
    <div className="student-layout">
      <aside className="student-sidebar noprint">
        <div className="student-profile">
          <div className="student-avatar-wrap">
            <div className="student-avatar">{initial}</div>
            <span className="student-online-indicator" aria-label="Online" />
          </div>
          <strong>{user.name}</strong>
          <span className="student-profile-role">STUDENT ACCOUNT</span>
        </div>

        <nav className="student-nav" aria-label="Student navigation">
          <span className="student-nav-heading">YOUR LEARNING</span>
          <NavLink to="/dashboard"><span aria-hidden="true">⌂</span>Home</NavLink>
          <NavLink to="/my-courses"><span aria-hidden="true">▤</span>My Courses</NavLink>
          <Link to="/my-courses"><span aria-hidden="true">✧</span>Certificates</Link>
        </nav>

        <div className="student-sidebar-divider" />
        <button
          className="student-logout"
          onClick={() => {
            logout();
            navigate('/login', { replace: true });
          }}
        >
          <span aria-hidden="true">⇥</span>Log out
        </button>
      </aside>

      <div className="student-content">
        <Outlet />
      </div>
    </div>
  );
}

export function Dashboard() {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/student/dashboard')
      .then((response) => setDashboardData(response.data))
      .catch((requestError) => setError(failedMessage(requestError)));
  }, []);

  if (error) return <Message error={error} />;
  if (!dashboardData) return <p className="muted">Loading…</p>;

  const statistics = [
    ['Enrolled', dashboardData.stats.enrolled],
    ['Completed', dashboardData.stats.completed],
    ['Certificates', dashboardData.stats.certificates],
  ];

  return (
    <>
      <div className="student-welcome">
        <h1>Hi {user.name.split(' ')[0]}, welcome back</h1>
        <p>Continue your learning journey.</p>
      </div>

      <div className="grid">
        {statistics.map(([label, count]) => (
          <div className="card" key={label}>
            <div className="stat">{count}</div>
            <span className="muted">{label}</span>
          </div>
        ))}
      </div>

      <h2 style={{ marginTop: 28 }}>Recent quiz attempts</h2>

      {dashboardData.recentAttempts.length ? (
        <table>
          <thead>
            <tr><th>Quiz</th><th>Score</th><th>Result</th></tr>
          </thead>
          <tbody>
            {dashboardData.recentAttempts.map((attempt) => (
              <tr key={attempt._id}>
                <td>{attempt.quizId?.title}</td>
                <td>{attempt.score}%</td>
                <td>{attempt.passed ? 'Passed' : 'Not passed'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="muted">No attempts yet. Open a course and take a quiz.</p>
      )}

      <p><Link className="btn" to="/my-courses">Go to my courses</Link></p>
    </>
  );
}

export function MyCourses() {
  const [enrollments, setEnrollments] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/enrollments/my')
      .then((response) => setEnrollments(response.data.enrollments))
      .catch((requestError) => setError(failedMessage(requestError)));
  }, []);

  if (error) return <Message error={error} />;
  if (!enrollments) return <p className="muted">Loading…</p>;

  return (
    <>
      <h1>My courses</h1>

      {!enrollments.length && (
        <p className="muted">
          You have not enrolled yet. <Link to="/courses"><u>Find a course</u></Link>.
        </p>
      )}

      <div className="grid">
        {enrollments.map((enrollment) => (
          <div className="card stack" key={enrollment._id}>
            <h3>{enrollment.course.title}</h3>
            <ProgressBar value={enrollment.progress.percentage} />
            <small className="muted">
              {enrollment.progress.percentage}% complete · {enrollment.completionStatus}
            </small>
            <div className="row">
              <Link className="btn sm" to={`/learn/${enrollment.courseId}`}>
                {enrollment.progress.percentage ? 'Resume' : 'Start'}
              </Link>
              <Link className="btn sm ghost" to={`/assistant/${enrollment.courseId}`}>
                AI assistant
              </Link>
              {enrollment.completionStatus === 'completed' && (
                <Link className="btn sm mint" to={`/certificate/${enrollment.courseId}`}>
                  Certificate
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export function Certificate() {
  const { courseId } = useParams();
  const [certificate, setCertificate] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/certificates/course/${courseId}`)
      .then((response) => setCertificate(response.data.certificate))
      .catch((requestError) => setError(failedMessage(requestError)));
  }, [courseId]);

  if (error) return <Message error={error} />;
  if (!certificate) return <p className="muted">Loading…</p>;

  return (
    <>
      <div className="cert">
        <p className="muted">Certificate of completion</p>
        <h1>{certificate.studentId.name}</h1>
        <p>has successfully completed</p>
        <h2>{certificate.courseId.title}</h2>
        <p className="muted">
          Issued {new Date(certificate.issuedAt).toLocaleDateString()} · ID {certificate.certificateId}
        </p>
      </div>
      <p style={{ textAlign: 'center' }} className="noprint">
        <button className="btn" onClick={() => window.print()}>
          Download / print as PDF
        </button>
      </p>
    </>
  );
}

export function Profile() {
  const { user, setUser } = useAuth();
  const [profileForm, setProfileForm] = useState({
    name: user.name,
    currentPassword: '',
    newPassword: '',
  });
  const [feedback, setFeedback] = useState({});

  const saveProfile = async (event) => {
    event.preventDefault();
    setFeedback({});

    try {
      const response = await api.put('/auth/profile', {
        name: profileForm.name,
        ...(profileForm.newPassword
          ? {
              currentPassword: profileForm.currentPassword,
              newPassword: profileForm.newPassword,
            }
          : {}),
      });

      setUser(response.data.user);
      setFeedback({ ok: 'Profile saved' });
      setProfileForm({ ...profileForm, currentPassword: '', newPassword: '' });
    } catch (error) {
      setFeedback({ error: failedMessage(error) });
    }
  };

  return (
    <form className="card form stack" onSubmit={saveProfile}>
      <h2>Profile</h2>
      <Message {...feedback} />
      <p className="muted">{user.email} · {user.role}</p>

      <div>
        <label>Name</label>
        <input
          value={profileForm.name}
          onChange={(event) => setProfileForm({ ...profileForm, name: event.target.value })}
        />
      </div>
      <div>
        <label>Current password</label>
        <input
          type="password"
          value={profileForm.currentPassword}
          onChange={(event) => setProfileForm({ ...profileForm, currentPassword: event.target.value })}
        />
      </div>
      <div>
        <label>New password</label>
        <input
          type="password"
          minLength={6}
          value={profileForm.newPassword}
          onChange={(event) => setProfileForm({ ...profileForm, newPassword: event.target.value })}
        />
      </div>
      <button className="btn">Save changes</button>
    </form>
  );
}
