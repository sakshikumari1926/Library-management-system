# Library Management System

A modern Library Management System built with Node.js, Express, MongoDB, and a responsive vanilla frontend.

## Features
- Admin and student authentication with JWT and bcrypt
- Dashboard with modern cards and analytics
- Book catalog with search and issue requests
- Admin controls for books, categories, issue approvals, and reports
- Student profile management and issue history
- Dark/light mode, responsive UI, toast notifications, and modal forms

## Project Structure
- public/ - frontend HTML, CSS, and JavaScript
- backend/ - models, routes, middleware, and config

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start MongoDB locally.
3. Create a `.env` file or use the provided `.env` values.
4. Start the server:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:3000` in your browser.

## Default Accounts
- Admin: register with role `admin`
- Student: register with role `student`

## Notes
- The app uses MongoDB at `mongodb://127.0.0.1:27017/library-management` by default.
- PDF and Excel exports are available in the Reports section for admins.
