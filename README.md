# MediCare Hospital Management System

A responsive React 18 + Vite Hospital Management System upgraded with REST API integration (`json-server`), React Context API state management, nested and dynamic routing (React Router v6), accessible semantic HTML5/CSS3 UI, and automated testing (Vitest + React Testing Library).

> **Demo Notice:** All patient profiles, vitals, medical records, and prescriptions shown in this project are sample demonstration data for educational evaluation only.

---

## Project Structure

```text
hospital-manage/
├── db.json                        # JSON Server REST API database
├── .env.example                   # Environment variable template (VITE_API_URL)
├── package.json                   # Scripts & dependencies
├── vite.config.js                 # Vite + Vitest configuration
└── src/
    ├── __tests__/                 # Automated unit, component, validation & API tests
    ├── components/                # Reusable UI components (Navbar, Footer, DoctorCard, Modal, StatusBanner, Loading, ScrollToTop, PageHeaderBg)
    ├── context/                   # Shared state via React Context API (ThemeContext, HospitalContext)
    ├── pages/                     # Route pages & nested dashboard views
    │   └── dashboard/             # Nested routes: Overview, Appointments, Records, Prescriptions
    ├── services/                  # REST API fetch client (api.js)
    ├── utils/                     # ES6+ validation & dashboard helpers (validators.js)
    ├── App.jsx                    # Lazy-loaded routes, Suspense, Error/404 handling
    ├── data.js                    # Static UI constants (services, specializations, time slots)
    └── index.css                  # Design tokens, dark mode, accessibility & base styles
```

---

## Data Storage Architecture

* **REST API (`json-server` via `src/services/api.js`):**
  * `/doctors` and `/doctors/:id` (`GET`)
  * `/appointments` (`GET`, `POST`, `PATCH`, `DELETE`)
  * `/patient`, `/vitals`, `/activity` (`GET`)
  * `/medicalRecords` (`GET`, `POST`)
  * `/prescriptions` (`GET`, `PATCH`)
  * `/reminders` (`GET`, `POST`, `PATCH`)
  * `/contactMessages` (`POST`)
* **Browser `localStorage` (`src/context/ThemeContext.jsx`):**
  * Stores **only** the user's light/dark theme preference (`darkMode`).

---

## Running Locally

### 1. Install dependencies
```bash
npm install
```

### 2. Start both the REST API and Frontend together
```bash
npm start
```
Or run them in two separate terminals:
```bash
# Terminal 1: JSON Server REST API (http://localhost:3001)
npm run server

# Terminal 2: Vite Dev Server (http://localhost:5173)
npm run dev
```

### 3. Run Tests & Production Build
```bash
npm test
npm run build
```

---

## Deployment Guide

1. **Backend (JSON Server API):**
   * Host `db.json` with a small Node/JSON Server service on **Render**, **Railway**, or **Glitch** using `npx json-server --watch db.json --port $PORT`.
2. **Frontend (Vite + React SPA):**
   * Deploy the repository to **Vercel** or **Netlify**.
   * Build command: `npm run build` | Output directory: `dist`
   * Set environment variable `VITE_API_URL` to your deployed JSON Server URL (see `.env.example`).
   * Add a SPA fallback rewrite (`/* -> /index.html`) so direct visits to `/doctors/1` or `/dashboard/appointments` resolve properly.
