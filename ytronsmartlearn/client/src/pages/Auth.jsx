import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth,dashboard } from '../context/AuthContext';
import { failedMessage } from '../services/api';
import { message as Message } from '../components/Protected';
import './Auth.css';

export function Login({ admin = false }) {
  const { login, adminLogin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const user = await (admin ? adminLogin(email, password) : login(email, password));
      navigate(dashboard(user.role));
    } catch (error) {
      setMessage(failedMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <section className="login-card">
        <div className="login-heading">
          <h1 className="login-title">{admin ? 'Admin login' : 'Welcome Back'}</h1>
          <p>{admin ? 'Sign in to manage your learning platform.' : 'Login to continue your learning journey.'}</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Email"
            required
          />

          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password"
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>

          {message && <p role="alert">{message}</p>}

          {!admin && (
            <>
              <p><Link to="/register">Create an account</Link></p>
              <p><Link to="/admin/login">Admin Login</Link></p>
            </>
          )}
        </form>
      </section>
    </div>
  );
}

export function AdminLogin() {
  return <Login admin />;
}

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
  });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const user = await register(form);
      navigate(dashboard(user.role));
    } catch (error) {
      setMessage(failedMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <section className="login-card">
        <div className="login-heading">
          <h1 className="login-title">Create your account</h1>
          <p>Start your learning journey with ytronApp.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label htmlFor="register-name">Full name</label>
          <input
            id="register-name"
            name="name"
            value={form.name}
            onChange={updateField}
            required
          />

          <label htmlFor="register-email">Email</label>
          <input
            id="register-email"
            name="email"
            type="email"
            value={form.email}
            onChange={updateField}
            required
          />

          <label htmlFor="register-password">Password</label>
          <input
            id="register-password"
            name="password"
            type="password"
            minLength={6}
            value={form.password}
            onChange={updateField}
            required
          />

          <fieldset className="role-picker">
            <div className="role-options">
              <label className={form.role === 'student' ? 'role-option selected' : 'role-option'}>
                <input
                  type="radio"
                  name="role"
                  value="student"
                  checked={form.role === 'student'}
                  onChange={updateField}
                />
                <span>Student</span>
              </label>
              <label className={form.role === 'instructor' ? 'role-option selected' : 'role-option'}>
                <input
                  type="radio"
                  name="role"
                  value="instructor"
                  checked={form.role === 'instructor'}
                  onChange={updateField}
                />
                <span>Instructor</span>
              </label>
            </div>
          </fieldset>

          <button type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create account'}
          </button>

          {message && <p role="alert">{message}</p>}

          <p>Already registered? <Link to="/login">Log in</Link></p>
        </form>
      </section>
    </div>
  );
}