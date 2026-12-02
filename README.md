# CampusCurb — Starter Project

A beginner-friendly full-stack web app starter for the CampusCurb MVP.

## Stack
- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express
- Database: PostgreSQL + Prisma ORM
- Authentication: JWT + bcrypt (scaffolded in backend dependencies)

## Requirements
Install:
- Node.js 20+
- npm
- PostgreSQL 15+

## 1. Create the database
Create a PostgreSQL database named `campuscurb`.

## 2. Backend setup
```bash
cd backend
cp .env.example .env
```
Edit `backend/.env` and set your PostgreSQL connection string and a long JWT secret.

```bash
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```
Backend runs at http://localhost:5000

## 3. Frontend setup
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at http://localhost:5173

## Current implementation
- Responsive landing/dashboard shell
- Navigation for Attendance, PG Finder and Roommate Finder
- Backend health-check API
- Prisma database schema for users, student profiles, subjects, attendance, timetable, PG listings, roommate preferences, requests and notifications

## Next implementation milestone
Build and test:
1. Student signup/login + college email verification
2. Attendance CRUD + safe-bunk calculator
3. PG listing CRUD + search
4. Roommate preference matching

## Important
This is a development starter, not a production-ready service. Before real users:
- Add email verification and password reset
- Add role-based authorization to every protected API
- Validate all request bodies
- Add rate limiting, secure cookies/token strategy, logging and backups
- Never commit `.env` or real student data
