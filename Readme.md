# prepAI — AI Placement Prep Tool

An AI-powered interview preparation web app for engineering students. Select a company and round type, answer AI-generated questions, receive scored feedback with ideal answers, and track your progress over sessions.

🔗 **Live Demo:** https://ai-placement-prep-flame.vercel.app

---

## Features

- **AI-Generated Questions** — Company-specific interview questions with difficulty calibrated by company tier
- **4 Round Types** — DSA, Technical, Aptitude, HR
- **20+ Companies** — Google, Amazon, Microsoft, TCS, Infosys, Flipkart, Swiggy and more
- **AI Feedback** — Score out of 10, feedback, ideal answer, and weak areas on every response
- **Session Tracking** — Sessions saved to MongoDB; track progress per company and round
- **Resume Analyzer** — Upload your resume and get AI-powered suggestions for tech placements
- **JWT Authentication** — Secure signup and login with password validation

---

## Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | React 18, Vite, React Router v6         |
| Backend    | Node.js, Express.js                     |
| Database   | MongoDB Atlas + Mongoose                |
| AI         | Groq API (openai/gpt-oss-20b)           |
| Auth       | JWT + bcryptjs                          |
| Deployment | Vercel (frontend) + Railway (backend)   |

---

## 📁 Project Structure

```text
ai-placement-prep/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── middleware/
│   │   └── auth.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   └── Session.js
│   │
│   ├── routes/
│   │   ├── auth.js
│   │   ├── questions.js
│   │   └── sessions.js
│   │
│   └── server.js
│
└── frontend/
    └── src/
        ├── api/
        │   └── axios.js
        │
        ├── pages/
        │   ├── Login.jsx
        │   ├── Signup.jsx
        │   ├── Dashboard.jsx
        │   ├── Session.jsx
        │   └── Resume.jsx
        │
        └── App.jsx
```


---

## Local Setup

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Groq API key — free at https://console.groq.com

### Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

PORT=5000
MONGO_URI=mongodb://localhost:27017/ai-placement-prep
JWT_SECRET=your_secret_key
GROQ_API_KEY=your_groq_key


```bash
npm run dev
```

### Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:

VITE_API_URL=http://localhost:5000/api


```bash
npm run dev
```

Open `http://localhost:5173`

---

## Environment Variables

### Backend

| Variable       | Description                        |
|----------------|------------------------------------|
| `PORT`         | Server port (default 5000)         |
| `MONGO_URI`    | MongoDB connection string          |
| `JWT_SECRET`   | Secret key for signing JWT tokens  |
| `GROQ_API_KEY` | Groq API key for AI features       |

### Frontend

| Variable        | Description         |
|-----------------|---------------------|
| `VITE_API_URL`  | Backend API base URL|

---

## How It Works

1. User signs up with name, email, course, college, passing year, and target role
2. On the dashboard, user picks a company and round type
3. Backend determines company tier and sends a calibrated prompt to Groq API
4. User answers 5 questions one by one
5. Each answer is evaluated by AI — score, feedback, ideal answer, weak areas
6. Session is saved to MongoDB with total score
7. Dashboard shows session counts per company and round

---

## API Endpoints

### Auth

POST /api/auth/signup
POST /api/auth/login


### Questions

POST /api/questions/generate
POST /api/questions/feedback
POST /api/questions/resume


### Sessions

POST /api/sessions
GET /api/sessions
GET /api/sessions/summary
GET /api/sessions/:id


---

## Deployment

- **Frontend** — Vercel, with `vercel.json` rewrite rules for React Router
- **Backend** — Railway, with environment variables set in the dashboard
- **Database** — MongoDB Atlas

---

## Author

**Pushpender Prajapati**
B.Tech CSE (AI) · Parul Institute of Engineering and Technology · Class of 2027
GitHub: https://github.com/Piyush2625S