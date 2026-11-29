# YtronSmartLearn

YtronSmartLearn is a role-based Learning Management System built for students, instructors, and administrators. It combines course delivery, progress tracking, quizzes, certificates, media uploads, and an AI learning assistant.

## Features

### Student

- Register and sign in securely
- Browse published courses
- Enroll in courses
- View modules, lessons, videos, and resources
- Track lesson completion and course progress
- Attempt course quizzes
- View issued certificates after meeting completion requirements
- Chat with the GPT-4o-mini learning assistant
- View and update profile information

### Instructor

- Create, update, and delete courses
- Publish or unpublish courses
- Create modules and lessons
- Upload lesson media to Cloudinary
- Create and remove quizzes
- View enrolled students

### Administrator

- Use a dedicated admin login
- View platform statistics
- Manage user status and roles
- Review courses
- Manage course categories
- Access instructor capabilities

## Technology Stack

### Frontend

- React 19
- React Router
- Axios
- Vite
- CSS

### Backend

- Node.js
- Express
- MongoDB with Mongoose
- JSON Web Tokens
- bcrypt password hashing
- Multer
- Cloudinary
- OpenAI Chat Completions API

## Architecture

```mermaid
flowchart LR
    Browser[React client]
    API[Express REST API]
    DB[(MongoDB Atlas)]
    Media[Cloudinary]
    AI[OpenAI GPT-4o-mini]

    Browser -->|HTTP + JWT| API
    API --> DB
    API --> Media
    API --> AI
```

The client stores the login token in browser storage and sends it in the `Authorization` header. The backend enforces authentication and role-based authorization on protected routes.

Project structure:

```text
ytronSmartLearn/
|-- client/
|   |-- src/
|   |   |-- components/
|   |   |-- context/
|   |   |-- layouts/
|   |   |-- pages/
|   |   `-- services/
|   `-- package.json
|-- server/
|   |-- config/
|   |-- controllers/
|   |-- middleware/
|   |-- models/
|   |-- routes/
|   |-- services/
|   |-- .env.example
|   `-- package.json
`-- README.md
```

## Prerequisites

- Node.js 18 or later
- npm
- MongoDB Atlas or another accessible MongoDB deployment
- A Cloudinary account
- An OpenAI API key with access to `gpt-4o-mini`

## Setup

### 1. Install server dependencies

```bash
cd server
npm install
```

### 2. Configure the server

Copy the environment template:

```bash
cp .env.example .env
```

Update `server/.env` with real values:

```env
MONGODB_URI=your_mongodb_connection_string
PORT=5001
JWT_SECRET=generate_a_long_random_secret
CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

AI_API_KEY=your_openai_api_key
AI_MODEL=gpt-4o-mini
```

Never commit `.env`, database credentials, JWT secrets, Cloudinary secrets, admin passwords, or API keys.

### 3. Start the backend

```bash
cd server
node index.js
```

The API is available at `http://localhost:5001/api` when `PORT=5001`.

Check server health at:

```text
http://localhost:5001/api/health
```

### 4. Install and configure the client

```bash
cd client
npm install
```

Create `client/.env.local`:

```env
VITE_API_URL=http://localhost:5001
```

### 5. Start the frontend

```bash
cd client
npm run dev
```

The Vite development URL is normally:

```text
http://localhost:5173
```

## Roles and Demo Accounts

| Role | Access |
| --- | --- |
| Student | Courses, enrollment, lessons, progress, quizzes, certificates, AI assistant |
| Instructor | All permitted student features plus course, module, lesson, quiz, and media management |
| Admin | Admin dashboard, users, roles, statistics, categories, courses, and instructor features |

Student and instructor accounts can be created through the registration page. Public registration cannot create an administrator.

For demonstration, create non-production accounts locally and record them only in the capstone presentation:

```text
Student email:    sukumar@gmail.com
Student password: Suku@12345

Instructor email:    nirmala@gmail.com
Instructor password: Nim@12345

Admin email:    configure in the demo database
Admin password: use a temporary local password
```

Do not publish demo credentials in the repository. The current server does not automatically create an admin from `ADMIN_*` environment variables; an admin user must be created securely in the database or seeded with a dedicated script.

## Screenshots

For the capstone report, add screenshots under `docs/screenshots/` and include:

1. Home page and course catalogue
2. Student dashboard
3. Course learning page
4. Quiz and result page
5. Certificate
6. Instructor course editor
7. Lesson and media manager
8. Admin dashboard
9. AI assistant conversation
10. Mobile responsive view

Use anonymized accounts and remove API keys, tokens, and other sensitive values from screenshots.

## Testing

Run backend tests:

```bash
cd server
node --test
```

Run frontend checks:

```bash
cd client
npm run lint
npm run build
```

## Main API Areas

- `/api/auth` - registration, login, admin login, and profiles
- `/api/courses` - course catalogue and course details
- `/api/instructor` - instructor course management
- `/api` learning routes - enrollment, progress, and certificates
- `/api/quizzes` - quiz creation, retrieval, and attempts
- `/api/ai` - AI conversations and chat sessions
- `/api/upload` - protected Cloudinary uploads
- `/api/admin` - platform administration

## Completion and Certificate Rules

A course is completed when:

1. All current lessons are marked complete.
2. The student has a passed attempt for every course quiz.

On completion, the system marks the enrollment complete and issues a unique certificate.

## Security Notes

- Keep all secrets in server-side environment variables.
- Rotate credentials immediately if they are exposed.
- Do not place OpenAI or Cloudinary secrets in frontend code.
- Use HTTPS in production.
- Restrict CORS to the deployed client URL.
- Use strong JWT secrets and admin passwords.
- Test role restrictions before deployment.

## Known Capstone Follow-up

- Add automated database-seeding for safe demo accounts.
- Replace the contact form placeholder with a working backend endpoint or clearly label it as a static form.
- Add more automated tests for course, quiz, progress, certificate, upload, and AI workflows.
- Deploy the client and server, then configure production environment variables.
