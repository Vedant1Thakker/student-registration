# 🚀 GitHub Deployment Guide

Follow these steps to push the EduPortal project to GitHub and share the link.

---

## Step 1: Create a GitHub Repository

1. Go to [https://github.com/new](https://github.com/new)
2. Fill in:
   - **Repository name**: `student-course-registration`
   - **Description**: Full-stack student course registration system with Node.js, Express, MongoDB
   - **Visibility**: Public ✅
3. **Do NOT** initialize with README (we already have one)
4. Click **"Create repository"**

---

## Step 2: Initialize Git Locally

Open terminal in the project root and run:

```bash
# Initialize git (if not already done)
git init

# Stage all files
git add .

# First commit
git commit -m "🎓 Initial commit: EduPortal Student Course Registration System

- JWT Authentication (register, login, profile management)
- MongoDB models: Student, Course, Enrollment
- RESTful API with Express.js (auth, courses, enrollments, students)
- Frontend SPA: HTML5, CSS3, Vanilla JavaScript
- Fetch API + DOM manipulation for dynamic content
- Course browsing with filters & pagination
- Enroll/drop with real-time seat tracking
- Dashboard with stats & profile management
- Input validation (client & server side)
- Responsive design with custom CSS design system"

# Set main branch
git branch -M main

# Connect to GitHub (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/student-course-registration.git

# Push to GitHub
git push -u origin main
```

---

## Step 3: Verify on GitHub

Visit: `https://github.com/YOUR_USERNAME/student-course-registration`

You should see all files including:
- `backend/` — Node.js + Express API
- `frontend/` — HTML/CSS/JS SPA
- `README.md` — Project documentation
- `.github/workflows/ci.yml` — CI pipeline

---

## Step 4: Enable GitHub Pages (Frontend Preview)

1. Go to your repo → **Settings** → **Pages**
2. Source: **Deploy from a branch**
3. Branch: `main` | Folder: `/frontend`
4. Click **Save**
5. Wait ~1 minute, then visit:
   `https://YOUR_USERNAME.github.io/student-course-registration/`

> ⚠️ Note: The frontend GitHub Pages demo will not connect to the backend unless you deploy it too.

---

## Step 5: Deploy Backend (Optional — for live demo)

### Option A: Railway (Recommended, free tier)

1. Go to [https://railway.app](https://railway.app)
2. **New Project** → **Deploy from GitHub repo**
3. Select your `student-course-registration` repo
4. Set **Root Directory**: `backend`
5. Add environment variables:
   ```
   MONGODB_URI=mongodb+srv://...  (from MongoDB Atlas)
   JWT_SECRET=your_production_secret_here
   PORT=5000
   ```
6. Deploy → Get your URL like `https://eduportal-xxx.railway.app`

### Option B: Render

1. Go to [https://render.com](https://render.com) → New Web Service
2. Connect GitHub repo
3. Root directory: `backend`
4. Build command: `npm install`
5. Start command: `node server.js`
6. Add the same env variables

### MongoDB Atlas (Cloud Database)

1. Go to [https://cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a free M0 cluster
3. Database Access: Create user with password
4. Network Access: Allow 0.0.0.0/0 (all IPs)
5. Connect → Copy the connection string
6. Replace `MONGODB_URI` in your deployment env vars

---

## Step 6: Update Frontend API URL

After deploying the backend, update `frontend/js/utils.js`:

```javascript
// Change this line:
const API_BASE = 'http://localhost:5000/api';

// To your deployed backend URL:
const API_BASE = 'https://your-backend.railway.app/api';
```

Then commit and push:
```bash
git add frontend/js/utils.js
git commit -m "🔧 Update API base URL for production"
git push
```

---

## Quick Reference

| Action | Command |
|--------|---------|
| Check status | `git status` |
| Stage changes | `git add .` |
| Commit | `git commit -m "message"` |
| Push | `git push` |
| Pull latest | `git pull` |
| View log | `git log --oneline` |
| New branch | `git checkout -b feature/branch-name` |
| Merge branch | `git merge feature/branch-name` |

---

## 🔗 Sharing the Link

Once pushed, your repository URL will be:
```
https://github.com/YOUR_USERNAME/student-course-registration
```

Share this link to submit your project! ✅
