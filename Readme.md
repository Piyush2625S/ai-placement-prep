# prepAI

prepAI is a MERN-stack AI interview preparation platform for placement candidates. Users can sign up, choose a company and interview round, answer AI-generated questions, receive role-aware feedback, save sessions, and review resume content.

**Live app:** https://ai-placement-prep-flame.vercel.app

## Features

- JWT-based signup and login
- Landing, dashboard, interview session, resume analyzer, and 404 pages
- Company and round selection across DSA, Technical, Aptitude, and HR
- Role-aware question generation and answer evaluation
- Score, written feedback, ideal answer, and weak-area tracking
- Dashboard summary, AI Coach recommendation, weak areas, and recent sessions
- Resume analysis from uploaded PDF or TXT content
- Responsive layouts for desktop and mobile
- Mobile dashboard navigation with accessible drawer behavior

## Tech Stack

| Area | Technology |
| --- | --- |
| Frontend | React 18, Vite, React Router, Axios |
| Backend | Node.js, Express 5 |
| Database | MongoDB with Mongoose |
| Authentication | JWT and bcryptjs |
| AI | Groq API using `openai/gpt-oss-20b` |
| PDF processing | `pdfjs-dist` |
| Frontend deployment | Vercel |

## Pages

- `/` — Landing page
- `/login` — Login
- `/signup` — Signup
- `/dashboard` — Dashboard and company list
- `/session` — Question, feedback, and scorecard flow
- `/resume` — Resume upload and AI analysis
- Unknown routes — 404 page

The dashboard, session, and resume routes require a stored JWT.

## Project Structure

```text
ai-placement-prep/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   └── Session.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── questions.js
│   │   └── sessions.js
│   └── server.js
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── axios.js
    │   └── pages/
    │       ├── Landing.jsx
    │       ├── Login.jsx
    │       ├── Signup.jsx
    │       ├── Dashboard.jsx
    │       ├── Session.jsx
    │       ├── Resume.jsx
    │       └── NotFound.jsx
    ├── index.css
    └── vercel.json
```

## Prerequisites

- Node.js 18 or newer
- npm
- MongoDB or MongoDB Atlas
- A Groq API key

## Local Development

### 1. Clone the repository

```bash
git clone https://github.com/Piyush2625S/ai-placement-prep.git
cd ai-placement-prep
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/prepai
JWT_SECRET=replace_with_a_long_random_secret
GROQ_API_KEY=replace_with_your_groq_api_key
```

Start the backend:

```bash
npm run dev
```

The API listens on `http://localhost:5000` when `PORT=5000`.

### 3. Configure the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Create `frontend/.env.local` if needed:

```env
VITE_API_URL=http://localhost:5000
```

Open `http://localhost:5173`.

`VITE_API_URL` is optional for local development, but if it is omitted the Axios instance currently falls back to `http://localhost:5001`. Set the variable to `http://localhost:5000` when the backend uses port 5000.

## Environment Variables

### Backend

| Variable | Purpose |
| --- | --- |
| `PORT` | Backend server port; defaults to `5000` |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign JWT access tokens |
| `GROQ_API_KEY` | Groq API key used for question, feedback, and resume prompts |

### Frontend

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Backend origin, for example `http://localhost:5000` or a deployed API URL |

## Role-Aware Interview Generation

The user's saved `targetRole` is loaded server-side. Empty or unknown roles default to `SDE`.

Supported roles:

- SDE
- SDE-2
- Frontend Developer
- Backend Developer
- Full Stack Developer
- Data Analyst
- Data Scientist
- ML Engineer
- DevOps Engineer
- Product Manager

The company tier sets the base difficulty distribution. The target role adds role-specific topics and can lower the DSA difficulty ceiling when appropriate. It does not raise a company's tier difficulty.

## Interview Flow

1. A user creates an account or logs in.
2. The dashboard loads session summaries and insights.
3. The user selects a company and one of four round types.
4. The backend generates five questions using the company tier and target role.
5. The user submits an answer for AI scoring.
6. Feedback includes a 0–10 score, written guidance, an ideal answer, and weak areas.
7. The completed session is saved in MongoDB.
8. The dashboard updates session counts and recent performance.

## API Routes

### Authentication

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/signup` | Public | Create a user and return a JWT |
| `POST` | `/api/auth/login` | Public | Authenticate a user and return a JWT |

### Questions

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/questions/generate` | Protected | Generate five role-aware questions |
| `POST` | `/api/questions/feedback` | Protected | Evaluate one answer |
| `POST` | `/api/questions/resume` | Protected | Analyze resume text |

### Sessions

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/sessions` | Protected | Save a completed session |
| `GET` | `/api/sessions` | Protected | List the user's sessions |
| `GET` | `/api/sessions/summary` | Protected | Get session and round summary counts |
| `GET` | `/api/sessions/insights` | Protected | Get AI Coach, weak-area, and recent-session insights |
| `GET` | `/api/sessions/:id` | Protected | Get one session |

Protected routes expect:

```text
Authorization: Bearer <jwt>
```

## Resume Analyzer

The resume page accepts PDF or TXT uploads. PDF text is extracted in the browser with `pdfjs-dist`; TXT files are read directly. The upload limit is 5 MB. Extracted text can be reviewed before it is sent to the existing resume analysis API.

## Scripts

### Backend

```bash
cd backend
npm run dev    # Start with nodemon
npm start      # Start with Node.js
```

### Frontend

```bash
cd frontend
npm run dev
npm run build
npm run preview
npm run lint
```

## Deployment

The frontend is configured for Vercel with `frontend/vercel.json`, which rewrites routes to `index.html` for React Router.

For deployment:

1. Deploy `frontend/` as the Vercel project.
2. Set `VITE_API_URL` to the deployed backend origin.
3. Deploy `backend/` to a Node-compatible host.
4. Set `PORT`, `MONGO_URI`, `JWT_SECRET`, and `GROQ_API_KEY` on the backend host.
5. Add the frontend and backend origins to the CORS configuration if they differ from the configured localhost and Vercel domains.

## Author

**Pushpender Prajapati**

- GitHub: https://github.com/Piyush2625S
