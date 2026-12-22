# MediTrack – Medicine Reminder Application

A learning-focused MERN application for registering users, managing sample medicine schedules, viewing today's medicines, and displaying in-app reminder labels. It is not a medical product. Use sample data only.

## Features
- User registration and login with bcrypt password hashing and JWT authentication
- User-specific medicine CRUD APIs
- Dashboard with time-sorted medicines and Due Now, Upcoming, Missed and Taken labels
- Mark medicines as Taken, edit and delete entries
- React forms, state, effects, routing and Fetch API

## Technologies
MongoDB, Mongoose, Express, React, Node.js, bcryptjs, JSON Web Token, Vite.

## Setup
1. Install Node.js and start MongoDB locally, or create a MongoDB Atlas database.
2. In `server`, run `npm install`, copy `.env.example` to `.env`, and set `MONGO_URI` and a private `JWT_SECRET`. Then run `npm run dev`.
3. In `client`, run `npm install`, copy `.env.example` to `.env`, then run `npm run dev`.
4. Open the Vite URL shown in the terminal.

## Environment variable names
Server: `PORT`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`
Client: `VITE_API_URL`
Never commit `.env` files.

## API endpoints
- `POST /api/auth/register` – create account
- `POST /api/auth/login` – login and receive JWT
- `GET /api/medicines` – list signed-in user's medicines
- `POST /api/medicines` – add medicine
- `PUT /api/medicines/:id` – update medicine or mark Taken
- `DELETE /api/medicines/:id` – delete medicine

All medicine endpoints require `Authorization: Bearer <token>`.

## Sample test login
Register a new sample account from the Register page. Do not use real personal or health details.

## AI-assisted development
Example prompts used: (1) Create Mongoose User and Medicine schemas with validation. (2) Debug JWT-protected Express CRUD routes so users only access their own records. (3) Build a React medicine dashboard with in-app reminder labels. Review generated code, test validation and API responses locally, and correct issues before use.
