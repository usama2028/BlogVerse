# BlogVerse - Premium Full-Stack Blog Application

BlogVerse is a modern, responsive, and visually stunning blogging platform built using a robust MERN (MongoDB, Express, React, Node.js) stack. It supports rich media publishing, user engagement, and a polished adaptive theme switcher.

---

## 🚀 Key Features

*   **Secure Authentication**: Token-based user authentication using JWT (Access & Refresh tokens). Uses secure, HTTP-only cookies to handle automatic silent token refreshes.
*   **Media Management**: Profiling and article cover uploads powered by **Multer** and **Cloudinary** cloud media storage.
*   **Engagement Suite**: Post liking/unliking with real-time counters, alongside full comment sections allowing nested user displays.
*   **Dashboard Feed**: Multi-category filter pills, search input triggers, newest/oldest sorting dropdowns, and paginated feed scroll.
*   **Adaptive Theme Switcher**: Modern navbar toggle that switches between dark and light modes, persisting user preference in local storage.
*   **Account Settings**: Change username and email, upload new profile picture, adjust passwords, view authored stories, and complete irreversible account deletion.

---

## 🛠️ Tech Stack

### Frontend
*   **React (v19)** (Client-side logic)
*   **Tailwind CSS (v4)** (Responsive theme-variable based styling)
*   **React Router DOM (v7)** (Route shielding and navigation)
*   **Axios** (With interceptors to automatically refresh expired access tokens)
*   **React Hot Toast** (Polished notifications)

### Backend
*   **Node.js & Express** (Server framework)
*   **Mongoose & MongoDB** (Database modeling and storage)
*   **Cloudinary** (Image hosting)
*   **Bcrypt & JSONWebTokens** (Password hashing and JWT generation)
*   **Multer** (Multipart file parsing)

---

## 📂 Project Structure

```text
Blog app/
├── backend/
│   ├── src/
│   │   ├── controllers/      # Route controllers (user, post, comment)
│   │   ├── database/         # MongoDB connection setup
│   │   ├── middlewares/      # Authentication & Error handlers
│   │   ├── models/           # Mongoose schemas (User, Post, Comment)
│   │   ├── routers/          # Express API route endpoints
│   │   └── utils/            # Cloudinary and response helpers
│   ├── .env                  # Backend credentials configuration
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/       # Shared Layouts (Navbar, Footer, ProtectedRoute)
    │   ├── context/          # State Providers (AuthContext, ThemeContext)
    │   ├── pages/            # Home, Login, Register, Profile, PostDetail, Create/Edit Post
    │   ├── service/          # Axios setup & interception
    │   ├── App.jsx           # Main router config
    │   └── index.css         # Custom font configurations & theme variables
    ├── vite.config.js        # Vite port configurations (runs on 5174)
    └── package.json
```

---

## ⚙️ Installation & Setup

### Prerequisites
*   [Node.js](https://nodejs.org/) installed on your machine.
*   A running [MongoDB](https://www.mongodb.com/) cluster.
*   A [Cloudinary](https://cloudinary.com/) account.

### 1. Configure the Backend

Create a file named `.env` in the `backend/` directory:

```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
DB_NAME=blog_app
ACCESS_TOKEN_SECRET=your_long_access_token_secret
REFRESH_TOKEN_SECRET=your_long_refresh_token_secret
ACCESS_TOKEN_EXPIRES_IN=1d
REFRESH_TOKEN_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_key
CLOUDINARY_API_SECRET=your_cloudinary_secret
NODE_ENV=development
```

Navigate to the `backend/` folder and start the server:
```bash
cd backend
npm install
npm run dev
```

### 2. Configure and Run the Frontend

Navigate to the `frontend/` folder and run the client:
```bash
cd ../frontend
npm install
npm run dev
```
Open `http://localhost:5174` in your browser.

---

## 🌐 API Reference

### User Routes (`/api/v1/users`)
*   `POST /register` — Register a new user (with profile avatar upload).
*   `POST /login` — Log in a user (saves refresh tokens in HTTP-only cookies).
*   `POST /logout` — Log out user and destroy cookies.
*   `POST /refresh-token` — Re-issue access tokens dynamically.
*   `GET /profile` — Fetch current user profile.
*   `PUT /profile` — Update username, email, or profile photo.
*   `DELETE /profile` — Delete account (and associated posts, comments, and cloud images).
*   `POST /change-password` — Change password.

### Post Routes (`/api/v1/posts`)
*   `GET /` — List posts (supports `page`, `limit`, `search`, and `sortBy` sorting).
*   `GET /with-comments` — Fetch posts with full nested comment arrays.
*   `POST /` — Create a new post (requires auth and cover image upload).
*   `GET /:postId` — Get single post.
*   `PUT /:postId` — Update post details.
*   `DELETE /:postId` — Delete post.
*   `GET /user/:userId` — Fetch posts written by a specific author.
*   `GET /category/:category` — Fetch posts of a specific category.
*   `POST /like-unlike/:postId` — Toggle post like status.

### Comment Routes (`/api/v1/comments`)
*   `POST /:postId` — Post a new comment on an article.
*   `GET /:postId` — Retrieve all comments for an article.
*   `PUT /:commentId` — Update comment contents.
*   `DELETE /:commentId` — Delete comment.
