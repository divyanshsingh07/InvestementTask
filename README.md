# MERN Investment Platform

A full-stack MERN investment system with authentication, protected APIs, referral tree, daily income logic, and a React dashboard to operate all backend features.

## Preview

![Dashboard Overview](./1st.png)
![Referral Tree](./2nd.png)
![Investments + Admin Tools](./3rd.png)

## What This Project Does

- Authentication: register/login with hashed passwords and JWT tokens.
- Protected APIs: JWT middleware ensures only authenticated access.
- Investments: create and track user investments.
- Dashboard: aggregate totals for investment, ROI, and level income.
- Referral tree: nested hierarchy from self-referencing users.
- Daily income engine: calculates ROI and level commissions (idempotent).
- Cron job: runs daily income calculation every midnight.
- React frontend: unified control panel for all APIs.

## Tech Stack

- Backend: Node.js, Express, MongoDB, Mongoose
- Auth: bcryptjs, jsonwebtoken
- Scheduler: node-cron
- Frontend: React (Vite) + CSS

## Project Structure

```
mern-investment-backend/
├─ server.js
├─ .env
├─ package.json
├─ nodemon.json
├─ src/
│  ├─ config/
│  │  └─ db.js
│  ├─ controllers/
│  │  ├─ authController.js
│  │  ├─ dashboardController.js
│  │  ├─ investmentController.js
│  │  └─ referralController.js
│  ├─ cron/
│  │  └─ dailyIncomeCron.js
│  ├─ middleware/
│  │  └─ auth.js
│  ├─ models/
│  │  ├─ User.js
│  │  ├─ Investment.js
│  │  ├─ RoiHistory.js
│  │  └─ LevelIncome.js
│  ├─ routes/
│  │  ├─ adminRoutes.js
│  │  ├─ authRoutes.js
│  │  ├─ dashboardRoutes.js
│  │  ├─ investmentRoutes.js
│  │  ├─ referralRoutes.js
│  │  └─ testRoutes.js
│  └─ services/
│     └─ incomeService.js
└─ frontend/
   ├─ index.html
   ├─ package.json
   ├─ vite.config.js
   └─ src/
      ├─ api.js
      ├─ App.jsx
      ├─ main.jsx
      └─ styles.css
```

## Environment Variables

Create `.env` in the project root:

```
PORT=8000
MONGO_URI=mongodb://127.0.0.1:27017/mern_investment
JWT_SECRET=supersecretkey
```

## Backend Setup

```
npm install
npm run dev
```

Backend runs at `http://localhost:8000`.

## Frontend Setup

```
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

If you want a different API base URL, create `frontend/.env`:

```
VITE_API_BASE_URL=http://localhost:8000
```

## Docker Setup (Frontend + Backend + MongoDB)

Build and run everything with Docker:

```
docker compose up --build
```

Services:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`
- MongoDB: `mongodb://localhost:27017/mern_investment`

Notes:
- The frontend is built with `VITE_API_BASE_URL=http://localhost:8000`.
- Backend reads `.env`, but `MONGO_URI` is overridden in `docker-compose.yml` to use the `mongo` container.

## API Reference (Core)

Auth:
- `POST /api/auth/register`
- `POST /api/auth/login`

Investments:
- `POST /api/investments` (JWT required)

Dashboard:
- `GET /api/dashboard` (JWT required)

Referrals:
- `GET /api/referrals/tree` (JWT required)

Admin:
- `POST /api/admin/run-income` (manual daily income trigger)

Test:
- `GET /api/test/protected` (JWT required)

## Backend Logic Overview

### Daily Income Service

`src/services/incomeService.js`:
- Calculates daily ROI, stored in `roi_histories`.
- Updates user balance.
- Distributes multi-level commissions to uplines.
- Prevents duplicate payouts with a daily idempotency check.

### Cron Job

`src/cron/dailyIncomeCron.js`:
- Runs daily at `00:00`.
- Executes the income service safely after DB connection.

## Frontend Features

The React dashboard provides a single interface for:
- User registration and login
- Copying user ID for referrals
- Creating investments
- Viewing dashboard totals and investment list
- Viewing referral tree
- Running manual income calculation
- Activity log for quick feedback

## How to Use Referrals

1. Register User A and copy their user ID.
2. Register User B using User A's ID in the `referredBy` field.
3. Login as User A and load referrals to see the nested tree.

## Notes

- CORS is enabled for `http://localhost:5173`.
- ROI and level income totals will remain `0` until the income job runs.
- The manual income route is intended for testing only.
