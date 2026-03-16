#!/bin/bash
# ============================================================
#  EduPortal — GitHub Deployment & Setup Script
#  Run this from the root of the project:
#    chmod +x setup.sh && ./setup.sh
# ============================================================

set -e

BLUE='\033[0;34m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}"
echo "  ╔═══════════════════════════════════════╗"
echo "  ║   🎓 EduPortal Setup Script           ║"
echo "  ║   Student Course Registration System  ║"
echo "  ╚═══════════════════════════════════════╝"
echo -e "${NC}"

# ── Step 1: Check Node.js ──────────────────────────────────
echo -e "${YELLOW}[1/6] Checking Node.js...${NC}"
if ! command -v node &> /dev/null; then
  echo -e "${RED}❌ Node.js not found. Install from https://nodejs.org${NC}"
  exit 1
fi
echo -e "${GREEN}✅ Node.js $(node -v) found${NC}"

# ── Step 2: Check MongoDB ──────────────────────────────────
echo -e "${YELLOW}[2/6] Checking MongoDB...${NC}"
if command -v mongod &> /dev/null; then
  echo -e "${GREEN}✅ MongoDB found${NC}"
else
  echo -e "${YELLOW}⚠️  MongoDB not found locally. Make sure to set MONGODB_URI in .env${NC}"
fi

# ── Step 3: Install backend dependencies ──────────────────
echo -e "${YELLOW}[3/6] Installing backend dependencies...${NC}"
cd backend
npm install
echo -e "${GREEN}✅ Dependencies installed${NC}"

# ── Step 4: Create .env file ──────────────────────────────
echo -e "${YELLOW}[4/6] Setting up environment variables...${NC}"
if [ ! -f ".env" ]; then
  cp .env.example .env
  echo -e "${GREEN}✅ .env file created from template${NC}"
  echo -e "${YELLOW}   ⚠️  Edit backend/.env with your MongoDB URI and JWT secret!${NC}"
else
  echo -e "${GREEN}✅ .env already exists${NC}"
fi

# ── Step 5: Seed the database ─────────────────────────────
echo -e "${YELLOW}[5/6] Seeding database with sample data...${NC}"
node seed.js && echo -e "${GREEN}✅ Database seeded${NC}" || echo -e "${YELLOW}⚠️  Seeding skipped (MongoDB may not be running)${NC}"
cd ..

# ── Step 6: Git setup ─────────────────────────────────────
echo -e "${YELLOW}[6/6] Initializing Git repository...${NC}"
if [ ! -d ".git" ]; then
  git init
  git add .
  git commit -m "🎓 Initial commit: EduPortal Student Course Registration System

Features:
- JWT Authentication (register, login, profile)
- Course browsing with filters (department, semester, category, level)
- Course enrollment/drop with seat tracking
- Student dashboard with stats
- Profile management & password change
- MongoDB with Mongoose ODM
- RESTful API with Express.js
- Responsive frontend (HTML5/CSS3/Vanilla JS)"
  echo -e "${GREEN}✅ Git repository initialized with initial commit${NC}"
else
  echo -e "${GREEN}✅ Git repository already initialized${NC}"
fi

echo ""
echo -e "${GREEN}╔═══════════════════════════════════════════╗"
echo "║   ✅ Setup complete!                      ║"
echo "╚═══════════════════════════════════════════╝${NC}"
echo ""
echo -e "Next steps:"
echo -e "  ${BLUE}1.${NC} Edit ${YELLOW}backend/.env${NC} with your MongoDB URI"
echo -e "  ${BLUE}2.${NC} Run: ${YELLOW}cd backend && npm run dev${NC}"
echo -e "  ${BLUE}3.${NC} Open: ${YELLOW}frontend/index.html${NC} in browser"
echo -e "  ${BLUE}4.${NC} Login: ${YELLOW}john.doe@student.edu / student123${NC}"
echo ""
echo -e "Push to GitHub:"
echo -e "  ${YELLOW}git remote add origin https://github.com/YOUR_USERNAME/student-course-registration.git"
echo -e "  git branch -M main"
echo -e "  git push -u origin main${NC}"
echo ""
