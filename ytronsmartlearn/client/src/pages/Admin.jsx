import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { failedMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { message as Message } from '../components/Protected';
import './Admin.css';

export function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [statistics, setStatistics] = useState(null);
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryName, setCategoryName] = useState('');
  const [categoryDescription, setCategoryDescription] = useState('');
  const [categorySearch, setCategorySearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [feedback, setFeedback] = useState({});
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);

  const loadDashboard = async () => {
    const [statsResponse, usersResponse, coursesResponse, categoriesResponse] = await Promise.all([
      api.get('/admin/stats'),
      api.get('/admin/users'),
      api.get('/admin/courses'),
      api.get('/categories'),
    ]);
    setStatistics(statsResponse.data.stats);
    setUsers(usersResponse.data.users);
    setCourses(coursesResponse.data.courses);
    setCategories(categoriesResponse.data.categories);
    setLoaded(true);
  };

  useEffect(() => {
    loadDashboard()
      .catch((error) => setFeedback({ error: failedMessage(error) }))
      .finally(() => setLoading(false));
  }, []);

  const runAction = async (action) => {
    try {
      await action();
      setFeedback({});
      await loadDashboard();
    } catch (error) {
      setFeedback({ error: failedMessage(error) });
    }
  };

  const visibleUsers = users.filter((account) => {
    const query = userSearch.trim().toLowerCase();
    return account.name.toLowerCase().includes(query) || account.email.toLowerCase().includes(query);
  });
  const visibleCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(categorySearch.trim().toLowerCase())
  );
  const statisticLabels = {
    users: 'Users',
    students: 'Students',
    instructors: 'Instructors',
    courses: 'Courses',
    published: 'Published courses',
    enrollments: 'Enrollments',
    categories: 'Categories',
    attempts: 'Quiz attempts',
    certificates: 'Certificates',
  };
  return (
    <div className="admin-dashboard">
      <header className="admin-dashboard-heading">
        <div className="admin-dashboard-title-row">
          <h1>Admin Dashboard</h1>
          <button
            className="admin-button admin-logout"
            onClick={() => {
              logout();
              navigate('/admin/login', { replace: true });
            }}
          >
            Log out
          </button>
        </div>
      </header>

      <Message {...feedback} />
      {loading && <p role="status">Loading dashboard...</p>}

      {!loading && loaded && (
        <>
          <details className="admin-panel admin-statistics">
            <summary>Platform statistics</summary>
            <dl>
              {Object.entries(statisticLabels).map(([key, label]) => (
                <div key={key}>
                  <dt>{label}</dt>
                  <dd>{statistics[key]}</dd>
                </div>
              ))}
            </dl>
          </details>
          <section className="admin-section">
            <h2>Users</h2>
            <input
              className="admin-search"
              type="search"
              placeholder="Search name or email"
              aria-label="Search users"
              value={userSearch}
              onChange={(event) => setUserSearch(event.target.value)}
            />
            <div className="admin-panel">
              <table className="admin-table">
                <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th></tr></thead>
                <tbody>
                  {visibleUsers.map((account) => (
                    <tr key={account._id}>
                      <td>{account.name}</td>
                      <td>{account.email}</td>
                      <td>
                        <select
                          aria-label={`Role for ${account.name}`}
                          disabled={account._id === user.id}
                          value={account.role}
                          onChange={(event) => {
                            const role = event.target.value;
                            runAction(() => api.put(`/admin/users/${account._id}/role`, { role }));
                          }}
                        >
                          <option value="student">Student</option>
                          <option value="instructor">Instructor</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td>
                        <select
                          aria-label={`Status for ${account.name}`}
                          disabled={account._id === user.id}
                          value={account.status}
                          onChange={(event) => {
                            const status = event.target.value;
                            runAction(() => api.put(`/admin/users/${account._id}`, { status }));
                          }}
                        >
                          <option value="active">Active</option>
                          <option value="blocked">Blocked</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!visibleUsers.length && <p className="admin-empty">No matching users.</p>}
            </div>
          </section>

          <section className="admin-section">
            <h2>All Courses</h2>
            {courses.length === 0 ? (
              <p className="admin-empty">No courses found.</p>
            ) : (
              <div className="admin-grid">
                {courses.map((course) => (
                  <article className="admin-card" key={course._id}>
                    <span className={`admin-status admin-status-${course.status}`}>{course.status}</span>
                    <h3><Link to={`/courses/${course._id}`}>{course.title}</Link></h3>
                    <p>Instructor: {course.instructorId?.name || 'Not assigned'}</p>
                    <p>Category: {course.categoryId?.name || 'None'}</p>
                    <div className="admin-card-actions">
                      <label>
                        Status
                        <select
                          value={course.status}
                          onChange={(event) => {
                            const status = event.target.value;
                            runAction(() => api.put(`/courses/${course._id}`, { status }));
                          }}
                        >
                          <option value="draft">Draft</option>
                          <option value="published">Published</option>
                          <option value="unpublished">Unpublished</option>
                        </select>
                      </label>
                      <button
                        type="button"
                        className="admin-button danger"
                        onClick={() => {
                          if (window.confirm('Remove this course and all its data?')) {
                            runAction(() => api.delete(`/courses/${course._id}`));
                          }
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="admin-section">
            <h2>All Categories</h2>
            <form
              className="admin-form"
              onSubmit={(event) => {
                event.preventDefault();
                runAction(async () => {
                  await api.post('/categories', { name: categoryName, description: categoryDescription });
                  setCategoryName('');
                  setCategoryDescription('');
                });
              }}
            >
              <input aria-label="New category name" placeholder="New Category Name" required value={categoryName} onChange={(event) => setCategoryName(event.target.value)} />
              <input aria-label="Category description" placeholder="Category description" value={categoryDescription} onChange={(event) => setCategoryDescription(event.target.value)} />
              <button className="admin-button" type="submit">Add Category</button>
            </form>
            <input
              className="admin-search"
              type="search"
              placeholder="Search categories"
              aria-label="Search categories"
              value={categorySearch}
              onChange={(event) => setCategorySearch(event.target.value)}
            />
            {visibleCategories.length === 0 ? (
              <p className="admin-empty">No matching categories.</p>
            ) : (
              <div className="admin-grid">
                {visibleCategories.map((category) => (
                  <article className="admin-card" key={category._id}>
                    <strong>{category.name}</strong>
                    <p>{category.description || 'No description'}</p>
                    <button
                      className="admin-button danger"
                      type="button"
                      onClick={() => {
                        if (window.confirm('Delete this category?')) {
                          runAction(() => api.delete(`/categories/${category._id}`));
                        }
                      }}
                    >
                      Delete
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
