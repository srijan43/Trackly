# Trackly 🚀

> Modern project management for high-performing teams.

Trackly is a full-stack project management platform built for collaboration, transparency, and productivity. It combines Kanban-style task boards, real-time chat, analytics, notifications, team management, and admin controls into a polished web experience.

---

## ✨ Key Features

- **Project dashboards** with progress tracking and activity insights
- **Kanban task board** for drag-and-drop workflow across stages
- **Task details** with priorities, due dates, assignees, attachments, and status updates
- **Real-time chat** for project communication using Socket.IO
- **Team management** with role-based access and user invitations
- **Analytics & charts** for performance, task distribution, and progress trends
- **Notifications** for assignments, status changes, and updates
- **Admin panel** for user management and system oversight
- **User profiles** with avatar upload and preference persistence
- **Responsive UI** with light/dark theme support

---

## 🧱 Tech Stack

### Frontend
- React 19
- Vite
- Redux Toolkit
- React Router DOM
- Tailwind CSS
- Socket.IO Client
- Recharts
- Framer Motion
- Axios
- @hello-pangea/dnd

### Backend
- Node.js
- Express
- MongoDB + Mongoose
- Socket.IO
- JWT authentication
- bcrypt / bcryptjs
- Multer
- Cloudinary
- Morgan

---

## 📁 Repository Structure

```
trackly/
├── backend/                # API server and real-time backend
│   ├── controllers/        # Route logic
│   ├── db/                 # MongoDB connection setup
│   ├── models/             # Mongoose schemas
│   ├── routes/             # API routes
│   ├── utils/              # Middleware and helpers
│   ├── index.js            # Backend entry point
│   └── package.json
│
├── frontend/               # React app
│   ├── public/
│   ├── src/
│   │   ├── components/     # Shared UI components
│   │   ├── layouts/        # Layout wrappers
│   │   ├── pages/          # Page-level views
│   │   ├── store/          # Redux store and slices
│   │   └── utils/          # API client, socket helpers
│   ├── package.json
│   └── vite.config.js
│
├── promoteAdmin.js         # Admin promotion helper script
└── README.md
```

---

## 🚀 Setup Guide

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

---

### 1. Clone the repository

```bash
git clone https://github.com/your-username/trackly.git
cd trackly
```

---

### 2. Install backend dependencies

```bash
cd backend
npm install
```

Create a `backend/.env` file with the following values:

```env
PORT=5001
MONGO_URI=mongodb://localhost:27017/trackly
JWT_SECRET=your_super_secret_jwt_key
JWT_REFRESH_SECRET=your_refresh_secret_key
CLIENT_URL=http://localhost:5173
```

Start the backend server:

```bash
npm run dev
```

The backend will be available at `http://localhost:5001`.

---

### 3. Install frontend dependencies

```bash
cd ../frontend
npm install
npm run dev
```

The frontend will be available at `http://localhost:5173`.

> The frontend is configured to proxy API requests to the backend during development.

---

### 4. Promote an admin user

From the project root, run:

```bash
node promoteAdmin.js
```

This script elevates an existing user to the `Admin` role.

---

## Deploy to Render

`render.yaml` describes one web service. It builds the frontend, and the backend serves it, so the site, API and live chat share one address.

1. In Render, choose **New > Blueprint** and connect this repository.
2. Pick the branch to deploy.
3. Enter `MONGODB_URI`, the three `CLOUDINARY_*` values and `GEMINI_API_KEY`. Render creates `JWT_SECRET` itself.

The service `name` in `render.yaml` sets the link. If you add a custom domain, set `CORS_ORIGIN` to its full address, for example `https://trackly.example.com`.

---

## 🔌 Environment Variables

### Backend (`backend/.env`)

- `PORT` — Backend server port
- `MONGO_URI` — MongoDB connection string
- `JWT_SECRET` — Secret for signing JWT access tokens
- `JWT_REFRESH_SECRET` — Secret for refresh tokens
- `CLIENT_URL` — Frontend origin for CORS and redirects

---

## 📌 Available Scripts

### Backend
- `npm run dev` — Start the backend with nodemon
- `npm start` — Run the backend once

### Frontend
- `npm run dev` — Start the Vite development server
- `npm run build` — Build the production bundle
- `npm run preview` — Preview the production build locally
- `npm run lint` — Run ESLint checks

---

## 🧩 API Overview

The backend exposes REST endpoints under `/api/v1` for authentication, projects, tasks, notifications, chat, and admin operations.

Example routes:

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`
- `GET /api/v1/projects`
- `POST /api/v1/projects`
- `PATCH /api/v1/projects/:id`
- `DELETE /api/v1/projects/:id`
- `GET /api/v1/tasks/project/:id`
- `POST /api/v1/tasks`
- `PATCH /api/v1/tasks/:id/status`
- `GET /api/v1/notifications`
- `GET /api/v1/messages/:contextId`
- `POST /api/v1/messages`

---

## 💡 Notes

- Use strong, unique values for JWT secrets.
- Keep `backend/.env` out of version control.
- Ensure MongoDB is running before starting the backend.
- If using MongoDB Atlas, update `MONGO_URI` accordingly.

---

## 📣 Contribution

Contributions are welcome! Submit issues or pull requests to improve functionality, address bugs, or enhance the UI.

---

## 📄 License

This project uses the `ISC` license unless otherwise specified in package metadata.
