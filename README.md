# AuthSphere - Full-Stack Authentication and Role Management

AuthSphere is a production-ready full-stack authentication system with role-based authorization for `user` and `admin`.

## Features

- User signup and login
- JWT access token authentication
- Refresh token rotation flow
- Secure password hashing with bcrypt
- Role-based authorization (Admin/User)
- Protected backend and frontend routes
- Profile management (name, email, bio, profile image)
- Admin panel to list and delete users
- Logout with refresh token invalidation
- Dark mode support and toast notifications

## Tech Stack

- Frontend: React.js (Vite), Tailwind CSS, React Router, Axios
- Backend: Node.js, Express.js
- Database: MongoDB with Mongoose
- Auth: JWT (access + refresh token)
- Security: bcrypt

## Folder Structure

```text
project-root/
  client/
    .env
    index.html
    package.json
    postcss.config.js
    tailwind.config.js
    vite.config.js
    src/
      App.jsx
      main.jsx
      index.css
      components/
        Navbar.jsx
        ProfileCard.jsx
        ProtectedRoute.jsx
      context/
        AuthContext.jsx
      pages/
        AdminPanel.jsx
        Dashboard.jsx
        Login.jsx
        Profile.jsx
        Register.jsx
        Signup.jsx
      services/
        api.js
  server/
    .env
    package.json
    server.js
    config/
      db.js
    controllers/
      authController.js
      userController.js
    middleware/
      authMiddleware.js
      roleMiddleware.js
    models/
      User.js
    routes/
      adminRoutes.js
      authRoutes.js
      userRoutes.js
    uploads/
      .gitkeep
    utils/
      generateToken.js
  .gitignore
  README.md
```

## API Endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `POST /api/auth/refresh`

### User

- `GET /api/user/profile`
- `PUT /api/user/profile`

### Admin

- `GET /api/admin/users`
- `DELETE /api/admin/user/:id`

## Installation

## 1. Clone or open project

```bash
cd "C:\Nikhil\Hackathon project"
```

## 2. Install backend dependencies

```bash
cd server
npm install
copy .env.example .env
```

## 3. Install frontend dependencies

```bash
cd ../client
npm install
copy .env.example .env
```

## Environment Variables

## Backend (`server/.env`)

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/auth_profile_app
JWT_ACCESS_SECRET=replace-with-a-long-random-access-secret
JWT_REFRESH_SECRET=replace-with-a-long-random-refresh-secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
ADMIN_SIGNUP_KEY=replace-with-admin-signup-key
CLIENT_URL=http://localhost:5173
```

Note: To register as `admin`, the signup form must send a valid `adminSignupKey` that matches `ADMIN_SIGNUP_KEY`.

## Frontend (`client/.env`)

```env
VITE_API_URL=http://localhost:5000/api
```

## Run the App

## Run backend

```bash
cd server
npm run dev
```

## Run frontend

```bash
cd client
npm run dev
```

Open `http://localhost:5173`

## Usage

1. Signup at `/signup` as `user`.
2. Login at `/login`.
3. Update your profile from `/profile`.
4. For admin access, signup with role `admin` and the correct admin signup key.
5. Open `/admin` to manage users.

## Screenshots

- Login Page: `docs/screenshots/login.png`
- Signup Page: `docs/screenshots/signup.png`
- User Dashboard: `docs/screenshots/dashboard-user.png`
- Admin Panel: `docs/screenshots/admin-panel.png`
- Profile Page: `docs/screenshots/profile.png`

## Future Improvements

- Move tokens to secure HttpOnly cookies
- Add email verification and forgot password flow
- Add rate limiting and login attempt lockout
- Add audit logs for admin actions
- Add automated unit/integration tests and CI pipeline
