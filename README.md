# Task Management Application

Full-stack task manager built with React + Vite, Express, MongoDB, and JWT.

## Requirements
- Node.js and npm
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## 1. Backend setup
Open a terminal in `backend`:
```bash
npm install
```
Copy `.env.example` to `.env` and update `JWT_SECRET` and `MONGO_URI`.
Start MongoDB, then run:
```bash
npm run dev
```
Backend: http://localhost:5000

## 2. Frontend setup
Open a second terminal in `frontend`:
```bash
npm install
npm run dev
```
Frontend: http://localhost:5173

## Features
- Register and login with hashed passwords and JWT authentication
- User-specific task access
- Create, read, update, and delete tasks
- Task status, priority, due date, search, and filters
- Responsive layout

## Notes
The frontend stores the JWT in localStorage for this learning project. For production, consider secure httpOnly cookies, stricter validation, rate limiting, and deployment-specific CORS settings.
