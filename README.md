# TaskFlow – Smart Task Management System

## 1. Project Title

**TaskFlow – Smart Task Management System**

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application built with JWT authentication, per-user data isolation, and a responsive SaaS dashboard interface.

---

## 2. Project Description

TaskFlow helps individuals organize daily work, prioritize deliverables, and track task progress from **Pending** to **In Progress** to **Completed**. Every user has an isolated, authenticated workspace backed by MongoDB and a RESTful Express API.

---

## 3. Problem Statement

Many beginners and small teams rely on scattered sticky notes or generic checklists that lack priority tracking, due-date visibility, search/filtering, and secure user authentication. TaskFlow solves this by providing a structured, fast, and secure task management workspace where users can create, filter, update, and monitor their tasks in one place.

---

## 4. Features

- **Authentication & Security**
  - User registration and login with `bcryptjs` password hashing.
  - Stateless JWT authentication (`Authorization: Bearer <token>`).
  - Protected frontend routes and backend API endpoints.
  - Strict per-user data isolation (users can only view, edit, or delete their own tasks).
- **Dashboard Overview**
  - Real-time task statistics cards: Total, Pending, In Progress, and Completed.
  - Recent tasks feed with quick status updates.
- **Full Task Management (CRUD)**
  - Create, view, edit, and delete tasks via accessible modal forms.
  - Set task priority (`low`, `medium`, `high`), status (`pending`, `in-progress`, `completed`), description, and due date.
  - Overdue task highlighting and delete confirmation modal.
- **Search, Filtering & Sorting**
  - Search tasks by title.
  - Filter by status and priority.
  - Sort by creation date or due date (ascending or descending).
- **UI/UX**
  - Modern SaaS layout with responsive sidebar navigation (desktop + mobile drawer).
  - Loading indicators, empty states, and toast notifications for success/error feedback.

---

## 5. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite 6, React Router DOM 7, Axios, Tailwind CSS v4, Lucide React |
| **Backend** | Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `cors`, `dotenv` |
| **Database** | MongoDB (Mongoose ODM with compound indexes) |
| **Testing** | Node.js built-in test runner (`node --test`), Supertest, `mongodb-memory-server` |

---

## 6. Project Architecture

TaskFlow follows a decoupled client-server architecture:

1. **React + Vite Frontend (`frontend/`)**: Handles UI rendering, client-side routing, form validation, and global auth/toast state. Sends HTTP requests to `/api/*` via Axios (proxied to `http://localhost:5000` in development).
2. **Express REST API (`backend/`)**: Validates incoming payloads with `express-validator`, verifies JWT tokens in `authMiddleware`, executes business logic in controllers, and normalizes errors in `errorMiddleware`.
3. **MongoDB (`User` & `Task` collections)**: Persists user credentials (hashed) and user-owned tasks with compound indexes for fast filtering and sorting.

---

## 7. Folder Structure

```text
Task_mangment/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection helper
│   ├── controllers/
│   │   ├── authController.js      # Register, login, and profile handlers
│   │   └── taskController.js      # Task CRUD, status patch, stats & filters
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT verification & req.user attachment
│   │   ├── errorMiddleware.js     # 404 & centralized error formatter
│   │   └── validateMiddleware.js  # express-validator error formatter
│   ├── models/
│   │   ├── Task.js                # Task schema + compound indexes
│   │   └── User.js                # User schema + bcrypt pre-save hook
│   ├── routes/
│   │   ├── authRoutes.js          # /api/auth/* routes
│   │   └── taskRoutes.js          # /api/tasks/* routes
│   ├── tests/
│   │   └── api.test.js            # Automated integration test suite
│   ├── utils/
│   │   ├── ApiError.js            # Custom operational error class
│   │   └── generateToken.js       # JWT signing helper
│   ├── app.js                     # Express app configuration
│   ├── server.js                  # Server entry point
│   ├── .env.example               # Backend environment template
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/            # Reusable UI modals, cards, filters, guards
│   │   ├── context/               # AuthContext & ToastContext
│   │   ├── hooks/                 # useAuth & useToast hooks
│   │   ├── layouts/               # DashboardLayout (responsive sidebar)
│   │   ├── pages/                 # Login, Register, Dashboard, Tasks pages
│   │   ├── services/              # Axios instance & API service modules
│   │   ├── App.jsx                # Route definitions
│   │   ├── index.css              # Tailwind CSS entry
│   │   └── main.jsx               # React entry point
│   ├── .env.example               # Frontend environment template
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## 8. Database Schema

### `User` Collection
| Field | Type | Constraints |
| --- | --- | --- |
| `name` | String | Required, trimmed, 2–60 chars |
| `email` | String | Required, unique, lowercase, valid email format |
| `password` | String | Required, min 6 chars, hashed with `bcryptjs`, `select: false` |
| `createdAt` / `updatedAt` | Date | Auto-managed via Mongoose `timestamps: true` |

### `Task` Collection
| Field | Type | Constraints |
| --- | --- | --- |
| `title` | String | Required, trimmed, 1–120 chars |
| `description` | String | Optional, trimmed, max 2000 chars |
| `status` | String | Enum: `pending`, `in-progress`, `completed` (default: `pending`) |
| `priority` | String | Enum: `low`, `medium`, `high` (default: `medium`) |
| `dueDate` | Date | Optional (`null` by default) |
| `user` | ObjectId | Required reference to `User` |
| `createdAt` / `updatedAt` | Date | Auto-managed via Mongoose `timestamps: true` |

**Database Indexes on `Task`:**
- `{ user: 1, createdAt: -1 }`
- `{ user: 1, status: 1, priority: 1 }`
- `{ user: 1, dueDate: 1 }`

---

## 9. API Documentation

Base URL: `http://localhost:5000/api`

### Authentication Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new user and return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Private | Get logged-in user profile |

### Task Endpoints (Requires `Authorization: Bearer <token>`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/tasks` | Create a new task |
| `GET` | `/api/tasks` | List user tasks (`?search=&status=&priority=&sortBy=&order=`) + `stats` |
| `GET` | `/api/tasks/:id` | Get a single task by ID |
| `PUT` | `/api/tasks/:id` | Update task fields |
| `PATCH` | `/api/tasks/:id/status` | Update only task status |
| `DELETE` | `/api/tasks/:id` | Delete a task |

### Health Check
- `GET /api/health` — Returns API status and timestamp.

---

## 10. Installation Instructions

### Prerequisites
- **Node.js** (v18+ recommended; verified on v24.21.0)
- **npm**
- **MongoDB** (local MongoDB Community Server or MongoDB Atlas connection string)

### Setup
```bash
# 1. Clone the repository
git clone <your-repo-url>
cd Task_mangment

# 2. Install backend dependencies
cd backend
npm install

# 3. Install frontend dependencies
cd ../frontend
npm install
```

*(Note for Windows PowerShell users: if `npm` is blocked by ExecutionPolicy, use `npm.cmd` instead.)*

---

## 11. Environment Variable Instructions

Create `backend/.env` based on `backend/.env.example`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/taskflow
JWT_SECRET=replace_with_a_strong_random_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Optional: create `frontend/.env` based on `frontend/.env.example` if deploying the frontend separately from the backend:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 12. How to Run Frontend and Backend

Open two terminals:

**Terminal 1 – Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 – Frontend:**
```bash
cd frontend
npm run dev
```

- Frontend URL: `http://localhost:5173`
- Backend API URL: `http://localhost:5000`

---

## 13. Screenshots

> Add screenshots of your running application here after starting the frontend and backend servers:
> - Login & Registration Pages: `[Add screenshot]`
> - Dashboard Overview & Stats Cards: `[Add screenshot]`
> - All Tasks Page with Filters: `[Add screenshot]`
> - Create / Edit Task Modal: `[Add screenshot]`

---

## 14. Testing Instructions

### Automated Backend Integration Tests

The backend includes an automated test suite (`backend/tests/api.test.js`) using `node --test`, `supertest`, and `mongodb-memory-server`:

```bash
cd backend
npm test
```

**Verified Test Coverage (6/6 passing):**
1. User registration, bcrypt password hashing, and duplicate email rejection (`409`).
2. Invalid registration payload rejection (`400`).
3. Valid user login and invalid credential rejection (`401`).
4. Unauthorized access blocking on `/api/auth/me` and `/api/tasks` (`401`).
5. Full task CRUD, status patching, search/filter/sort, invalid ObjectId (`400`), and missing task (`404`).
6. Strict user data isolation across separate accounts (`403`).

### Frontend Production Build Verification
```bash
cd frontend
npm run build
```

---

## 15. Known Limitations

- **External MongoDB Required for Runtime:** Automated tests use `mongodb-memory-server`, whereas running the live server (`npm run dev` / `npm start`) requires a running local MongoDB instance or a MongoDB Atlas URI in `backend/.env`.
- **No Automated Frontend E2E Tests:** The frontend production bundle was verified with `vite build`, while end-to-end browser tests (e.g., Playwright/Cypress) are not yet configured.
- **No Password Reset Flow:** Forgot-password / email verification flows are out of scope for this version.
- **Single-User Tasks Only:** Tasks are private per user; team sharing/assignment is not included.

---

## 16. Code0 AI Development Experience

> **Placeholder Section:** Complete this section only after performing these activities yourself using the **Code0 VS Code extension**.

### Activity 1: `[Placeholder – Activity Performed]`
- **Activity performed:** `[Describe what you asked Code0 to do]`
- **How Code0 helped:** `[Explain how Code0 assisted]`
- **What I independently verified:** `[Explain how you tested/checked the output]`
- **Final outcome:** `[State the final result]`

### Activity 2: `[Placeholder – Activity Performed]`
- **Activity performed:** `[Describe what you asked Code0 to do]`
- **How Code0 helped:** `[Explain how Code0 assisted]`
- **What I independently verified:** `[Explain how you tested/checked the output]`
- **Final outcome:** `[State the final result]`

### Activity 3: `[Placeholder – Activity Performed]`
- **Activity performed:** `[Describe what you asked Code0 to do]`
- **How Code0 helped:** `[Explain how Code0 assisted]`
- **What I independently verified:** `[Explain how you tested/checked the output]`
- **Final outcome:** `[State the final result]`
