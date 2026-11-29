import { Routes, Route, Outlet, Navigate } from 'react-router-dom';
import Contact from './pages/Contact';
import { SiteFooter, SiteHeader } from './layouts/SiteLayout';
import { Protected } from './components/Protected';
import Home from './pages/Home';
import { Login, Register, AdminLogin } from './pages/Auth';
import { Courses, CourseDetail } from './pages/Courses';
import Learn from './pages/Learn';
import { Quiz } from './pages/Quiz';
import { AssistantPage } from './components/AiChat';
import { AdminDashboard } from './pages/Admin';
import {
  InstructorDashboard,
  CourseForm,
  ContentManager,
} from './pages/Instructor';
import {
  StudentLayout,
  Dashboard,
  MyCourses,
  Profile,
  Certificate,
} from './pages/Student';

const StudentRole= ['student'];
const InstructorRole= ['instructor', 'admin'];

export default function App() {
  return (
    <Routes>
      <Route
        element={
          <>
            <SiteHeader />
            <main className="wrap"><Outlet /></main>
            <SiteFooter />
          </>
        }
      >
        <Route path="/" element={<Home />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/courses/:id" element={<CourseDetail />} />

        <Route element={<StudentLayout />}>
          <Route path="/profile" element={<Protected><Profile /></Protected>} />
          <Route path="/dashboard" element={<Protected roles={StudentRole}><Dashboard /></Protected>} />
          <Route path="/my-courses" element={<Protected roles={StudentRole}><MyCourses /></Protected>} />
          <Route path="/learn/:id" element={<Protected><Learn /></Protected>} />
          <Route path="/quiz/:id" element={<Protected><Quiz /></Protected>} />
          <Route path="/assistant/:courseId" element={<Protected><AssistantPage /></Protected>} />
          <Route path="/certificate/:courseId" element={<Protected roles={StudentRole}><Certificate /></Protected>} />
        </Route>

        <Route path="/instructor" element={<Protected roles={InstructorRole}><InstructorDashboard /></Protected>} />
        <Route path="/instructor/create-course" element={<Protected roles={InstructorRole}><CourseForm /></Protected>} />
        <Route path="/instructor/courses/new" element={<Navigate to="/instructor/create-course" replace />} />
        <Route path="/instructor/courses/:id/edit" element={<Protected roles={InstructorRole}><CourseForm /></Protected>} />
        <Route path="/instructor/courses/:id/content" element={<Protected roles={InstructorRole  }><ContentManager /></Protected>} />
        <Route path="/admin" element={<Protected roles={['admin']} loginPath="/admin/login"><AdminDashboard /></Protected>} />
        <Route path="*" element={<p className="pad">Page not found.</p>} />
      </Route>
    </Routes>
  );
}