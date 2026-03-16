# 🎓 EduPortal — Student Course Registration System

A full-stack web application for college student course registration, built with **HTML5, CSS3, JavaScript, Node.js, Express.js, and MongoDB**.

---

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Reference](#api-reference)
- [Screenshots](#screenshots)
- [Development Tools](#development-tools)

---

## ✨ Features

- **Authentication** — JWT-based secure login & registration
- **Course Browsing** — Filter by department, semester, category, level, and keyword search
- **Course Enrollment** — Enroll or drop courses with real-time seat tracking
- **My Dashboard** — Overview of enrolled courses, credit hours, and stats
- **Profile Management** — Update personal info and change password
- **Admin Role** — Manage courses and view all student enrollments
- **Responsive Design** — Works on desktop, tablet, and mobile
- **Input Validation** — Client-side (DOM API) + server-side (Mongoose) validation
- **Toast Notifications** — Real-time feedback for all user actions

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3, Vanilla JavaScript (ES6+) |
| DOM Manipulation | JavaScript DOM API |
| HTTP Client | Fetch API + JSON |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose ODM |
| Authentication | JWT (jsonwebtoken) + bcryptjs |
| Dev Tools | VS Code, Git, Browser DevTools |

---

## 📁 Project Structure

```
student-registration/
├── backend/
│   ├── models/
│   │   ├── Student.js        # Student schema with bcrypt hashing
│   │   ├── Course.js         # Course schema with virtuals
│   │   └── Enrollment.js     # Enrollment schema (prevents duplicates)
│   ├── routes/
│   │   ├── auth.js           # Register, Login, Profile, Password
│   │   ├── courses.js        # CRUD for courses with filters
│   │   ├── enrollments.js    # Enroll, Drop, Check enrollment
│   │   └── students.js       # Student stats and admin management
│   ├── middleware/
│   │   └── auth.js           # JWT protect + adminOnly middleware
│   ├── server.js             # Express app entry point
│   ├── seed.js               # Database seeder with sample data
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── css/
│   │   └── style.css         # Complete design system + responsive CSS
│   ├── js/
│   │   ├── utils.js          # API client, auth, toast, validator, helpers
│   │   ├── auth.js           # Login/Register form logic
│   │   └── app.js            # Navigation, dashboard, courses, profile
│   └── index.html            # Single-page application entry
│
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v16+ and **npm**
- **MongoDB** running locally (`mongodb://localhost:27017`) or MongoDB Atlas URI
- **Git** for version control

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/student-course-registration.git
cd student-course-registration
```

### 2. Set Up the Backend

```bash
cd backend
npm install
```

Create a `.env` file:
```bash
cp .env.example .env
```

Edit `.env` with your settings:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/student_registration
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
```

### 3. Seed the Database

```bash
node seed.js
```

This creates:
- **12 sample courses** across departments
- **Admin account**: `admin@college.edu` / `admin123`
- **Sample student**: `john.doe@student.edu` / `student123`

### 4. Start the Backend

```bash
npm start
# or for development with auto-restart:
npm run dev
```

Server runs at: `http://localhost:5000`

### 5. Open the Frontend

Open `frontend/index.html` in your browser directly, or serve with a static server:

```bash
# Using VS Code Live Server extension, OR:
npx serve frontend
# Open http://localhost:3000
```

---

## 📡 API Reference

### Auth Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new student |
| POST | `/api/auth/login` | Login and get JWT token |
| GET | `/api/auth/me` | Get current student profile |
| PUT | `/api/auth/update-profile` | Update profile info |
| PUT | `/api/auth/change-password` | Change password |

### Course Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/courses` | Get all courses (with filters) |
| GET | `/api/courses/:id` | Get single course |
| POST | `/api/courses` | Create course (admin) |
| PUT | `/api/courses/:id` | Update course (admin) |
| DELETE | `/api/courses/:id` | Deactivate course (admin) |

**Query Parameters for GET /api/courses:**
- `search` — keyword search
- `department` — filter by department
- `semester` — filter by semester
- `category` — Core / Elective / Lab / Seminar / Project
- `level` — 100 / 200 / 300 / 400 / 500
- `page` — page number (default: 1)
- `limit` — results per page (default: 12)

### Enrollment Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/enrollments/my` | Get my active enrollments |
| POST | `/api/enrollments/enroll` | Enroll in a course |
| DELETE | `/api/enrollments/drop/:courseId` | Drop a course |
| GET | `/api/enrollments/check/:courseId` | Check if enrolled |
| GET | `/api/enrollments/all` | All enrollments (admin) |

### Authentication

All protected endpoints require the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## 🎨 Design System

The frontend uses a custom design system with:

- **Colors**: Navy `#1a1f5e`, Burnt Orange `#e85d26`, Academic Gold `#c9a227`
- **Fonts**: Playfair Display (headings) + DM Sans (body) + DM Mono (code)
- **Components**: Cards, Badges, Modals, Toasts, Tables, Pagination
- **Animations**: Fade-in, slide-up, skeleton loading

---

## 🔐 Security Features

- Passwords hashed with **bcrypt** (10 salt rounds)
- **JWT tokens** with configurable expiry
- Protected API routes with **auth middleware**
- **Role-based access** (student vs admin)
- Input validation on both client and server

---

## 🛠 Development Tools

| Tool | Purpose |
|------|---------|
| VS Code | Primary IDE with extensions |
| Browser DevTools | Debugging JS, Network, CSS |
| Git | Version control |
| MongoDB Compass | Database visualization |
| Postman / Thunder Client | API testing |
| nodemon | Auto-restart on file changes |

---

## 🧪 Testing the API

You can test the API using curl or Postman:

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Jane","lastName":"Smith","email":"jane@test.com","password":"test123","department":"Computer Science","year":2}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john.doe@student.edu","password":"student123"}'

# Get Courses (requires token)
curl http://localhost:5000/api/courses \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 📝 Git Workflow

```bash
# Initialize and first commit
git init
git add .
git commit -m "Initial commit: Student Course Registration System"

# Push to GitHub
git remote add origin https://github.com/YOUR_USERNAME/student-course-registration.git
git branch -M main
git push -u origin main
```

---

## 🌐 Deployment

### Backend (Railway / Render / Heroku)
1. Set environment variables: `MONGODB_URI`, `JWT_SECRET`, `PORT`
2. Set start command: `node server.js`

### Frontend (GitHub Pages / Netlify / Vercel)
1. Update `API_BASE` in `frontend/js/utils.js` to your deployed backend URL
2. Deploy the `frontend/` directory

---

## 👥 Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@college.edu | admin123 |
| Student | john.doe@student.edu | student123 |

---

## 📄 License

MIT License © 2025 — Built for educational purposes.
