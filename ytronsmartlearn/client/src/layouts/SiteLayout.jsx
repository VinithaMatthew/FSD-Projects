import { NavLink } from 'react-router-dom';
import ytronLogo from '../assets/company_logo/ytronLogo.png';
import './SiteLayout.css';
import { useAuth, dashboard } from '../context/AuthContext.jsx';

export function SiteHeader() {
  const { user } = useAuth();

  return (
    <header className="site-header">
      <NavLink to="/" aria-label="Ytron Smart Learn home">
        <img src={ytronLogo} alt="Ytron Smart Learn" className="site-header-logo" />
      </NavLink>

      <ul className="site-header-nav">
        <li>
          <NavLink to="/" end>Home</NavLink>
        </li>
        <li>
          <NavLink to="/courses" end>Courses</NavLink>
        </li>
        <li>
          <NavLink to="/contact" end>Contact</NavLink>
        </li>
      </ul>
      <div className="site-header-actions">
        {user ? (
          <NavLink to={dashboard(user.role)} className="site-header-link">
            Dashboard
          </NavLink>
        ) : (
          <>
            <NavLink to="/login" className="site-header-link">
              Login
            </NavLink>
            <NavLink to="/register" className="site-header-link">
              Register
            </NavLink>
          </>
        )}
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <section>
          <img src={ytronLogo} alt="Ytron Smart Learn Logo" className="logo" />
          <p>
            Empowering students and educators with structured digital learning, interactive assessments, and real-time progress tracking.
          </p>
        </section>

        <nav className="footer-company" aria-label="Company">
          <h4>Company</h4>
          <ul>
            <li>
              <NavLink to="/" end>Home</NavLink>
            </li>
            <li>
              <NavLink to="/courses" end>Courses</NavLink>
            </li>
            <li>
              <NavLink to="/contact" end>Contact</NavLink>
            </li>
          </ul>
        </nav>

        <section className="footer-newsletter">
          <h4>Subscribe to our newsletter</h4>
          <p>The latest news, articles, and resources, sent to your inbox weekly.</p>
          <form onSubmit={(event) => event.preventDefault()}>
            <input type="email" placeholder="Enter your email" aria-label="Email" />
            <button type="submit">Subscribe</button>
          </form>
        </section>
      </div>

    </footer>
  );
}