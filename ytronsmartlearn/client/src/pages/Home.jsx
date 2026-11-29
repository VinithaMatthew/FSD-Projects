import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import './home.css';

import microsoftLogo from '../assets/company_logo/microsoft_logo.svg';
import walmartLogo from '../assets/company_logo/walmart_logo.svg';
import accentureLogo from '../assets/company_logo/accenture_logo.svg';
import paypalLogo from '../assets/company_logo/paypal_logo.svg';
import adobeLogo from '../assets/company_logo/adobe_logo.svg';

import htmlImage from '../assets/course_logo/html.jpg';
import aiResumeImage from '../assets/course_logo/aiResume.jpg';
import javascriptImage from '../assets/course_logo/javascript.jpg';
import mernAuthImage from '../assets/course_logo/mernauth.jpg';
import mernDeployImage from '../assets/course_logo/merndeploy.jpg';
import mongodbImage from '../assets/course_logo/mongodb.jpg';
import nodejsImage from '../assets/course_logo/nodejs.jpg';
import reactRouterImage from '../assets/course_logo/reactrouter.jpg';
import realtimeImage from '../assets/course_logo/realtime.jpg';
import tailwindImage from '../assets/course_logo/tailwind.jpg';
import textToImageImage from '../assets/course_logo/texttoimage.jpg';
import amaraPhoto from '../assets/testimonies/amara_okafor.jpg';
import chloePhoto from '../assets/testimonies/chloe_lin.jpg';
import elenaPhoto from '../assets/testimonies/elena_rostova.jpg';
import marcusPhoto from '../assets/testimonies/marcus_vance.jpg';
import rohanPhoto from '../assets/testimonies/rohan_kapoor.jpg';


const courseImageByTitle = {
  'HTML Fundamentals': htmlImage,
  'AI Resume Builder': aiResumeImage,
  'JavaScript Essentials': javascriptImage,
  'MERN Authentication': mernAuthImage,
  'MERN Deployment': mernDeployImage,
  'MongoDB Basics': mongodbImage,
  'Node.js Backend Development': nodejsImage,
  'React Router': reactRouterImage,
  'Real-Time Applications': realtimeImage,
  'Tailwind CSS': tailwindImage,
  'Text-to-Image AI': textToImageImage,
};



const testimonials = [
  {
    name: 'Elena Rostova',
    course: 'Master Front End HTML 5 in Depth',
    image: elenaPhoto,
    quote: 'I thought I knew HTML until I took the Master Front End HTML 5 in Depth course on Ytron Smart Learn. Learning semantic markup, accessibility, and modern web structure completely leveled up how I build websites from scratch.',
  },
  {
    name: 'Amara Okafor',
    course: 'Master Backend Node.js in Depth',
    image: amaraPhoto,
    quote: 'The Master Backend Node.js in Depth course on Ytron Smart Learn taught me how to architect scalable APIs and handle server-side logic properly. Every lesson felt directly applicable to real industry projects.',
  },
  {
    name: 'Rohan Kapoor',
    course: 'Master Security MERN Auth in Depth',
    image: rohanPhoto,
    quote: 'Security used to be the most intimidating part of web development for me. Ytron Smart Learn’s Master Security MERN Auth in Depth broke down JWTs, OAuth, and role-based access control into clear, production-ready patterns.',
  },
  {
    name: 'Chloe Lin',
    course: 'Master Frontend JavaScript in Depth',
    image: chloePhoto,
    quote: 'Master Frontend JavaScript in Depth on Ytron Smart Learn finally made asynchronous programming, closures, and the DOM click for me. The practical coding exercises gave me the confidence to write clean, bug-free code.',
  },
  {
    name: 'Marcus Vance',
    course: 'Build Full Stack AI Resume SaaS in React JS',
    image: marcusPhoto,
    quote: 'Building a real-world SaaS product from the ground up was the best way to learn. The Build Full Stack AI Resume SaaS in React JS course on Ytron Smart Learn walked me through AI integration and state management step by step.',
  },
];
export { courseImageByTitle, testimonials };

export default function Home() {
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [coursesError, setCoursesError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllCourses, setShowAllCourses] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadCourses() {
      try {
        const { data } = await api.get('/courses', {
          params: { limit: 100 },
        });

        if (!Array.isArray(data.courses)) {
          throw new Error('Invalid courses response.');
        }

        if (!cancelled) setCourses(data.courses);
      } catch (error) {
        if (!cancelled) {
          setCoursesError(
            error.response?.data?.message || 'Could not load courses.'
          );
        }
      } finally {
        if (!cancelled) setLoadingCourses(false);
      }
    }

    loadCourses();
    return () => {
      cancelled = true;
    };
  }, []);

  const matchingCourses = courses.filter((course) =>
    `${course.title} ${course.description} ${course.categoryId?.name || ''}`
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase())
  );

  const visibleCourses = showAllCourses
    ? matchingCourses
    : matchingCourses.slice(0, 4);

  return (
    <>
      <section className="Hero">
        <h3>
          Empower your future with courses designed to{' '}
          <span className="scribble">fit your goals</span>.
        </h3>
        <p>
          Explore courses, build practical skills, and learn at your own pace
          with ytronApp.
        </p>
      </section>

      <form
        className="search-form"
        onSubmit={(event) => event.preventDefault()}
      >
        <div className="search-field">
          <input
            type="search"
            aria-label="Search courses"
            placeholder="Search for courses..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
          <button type="submit" className="btn-search">
            Search
          </button>
        </div>
      </form>

      <section className="Trusted-Companies">
        <h4>Companies in our learning community</h4>
        <div className="company-logos">
          <img src={microsoftLogo} alt="Microsoft" />
          <img src={walmartLogo} alt="Walmart" />
          <img src={accentureLogo} alt="Accenture" />
          <img src={paypalLogo} alt="PayPal" />
          <img src={adobeLogo} alt="Adobe" />
        </div>
      </section>

      <section className="Courses-Card">
        <div className="Course-Heading">
          <h3>Learn something new</h3>
          <p>
            Discover courses to help you develop skills and reach your goals.
          </p>
        </div>
      </section>

      <section className="Testimonies">
        <h3>Testimonials</h3>
        <p>Hear about our learners’ experiences.</p>
        <div className="testimonial-section">
          <div className="testimonial-track">
            {[false, true].map((duplicate) => (
              <div
                className="testimonial-group"
                key={duplicate ? 'duplicate' : 'original'}
                aria-hidden={duplicate ? 'true' : undefined}
              >
                {testimonials.map((testimonial) => (
                  <article className="testimonial-card" key={testimonial.name}>
                    <div className="testimonial-student">
                      <img src={testimonial.image} alt="" />
                      <div>
                        <h3>{testimonial.name}</h3>
                        <p>{testimonial.course}</p>
                      </div>
                    </div>
                    <blockquote>“{testimonial.quote}”</blockquote>
                  </article>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}