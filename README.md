# LIFOS — Your Life. One Platform.

All-in-One Personal Productivity, Finance, Calendar, File Management, Online Tools, Information Center, and AI Assistant SaaS built with **JavaScript-only** MERN + Redis/BullMQ + Vite PWA.

---

## Tech Stack

- **Frontend (`client/`):** React 18, Vite, Tailwind CSS v4, shadcn/ui (JSX), Redux Toolkit & RTK Query, React Router v7, React Hook Form + Zod, Lucide React, Recharts, Vite PWA (`idb` offline outbox)
- **Backend (`server/`):** Node.js (ES Modules), Express.js, MongoDB Atlas + Mongoose, Redis + BullMQ, Zod, JWT (HttpOnly cookies + refresh token rotation), Argon2id, Helmet, CORS, Multer
- **CI/CD & Deployment:** GitHub Actions (`.github/workflows/ci.yml`), Vercel (`client/vercel.json`), Render (`render.yaml`)

---

## Modules

1. **Dashboard (My Day):** Daily briefing, customizable widgets, Universal Quick Add (`+ Quick Add`), Global Search (`Ctrl/Cmd + K`), Notifications bell
2. **Productivity:** Tasks (List & Kanban), Notes (folders & pinning), Habits (streaks + Free limit 5), Goals (Free limit 3), BullMQ-scheduled Reminders
3. **Calendar:** Day / Week / Month views, UTC event storage, Pomodoro focus timer (25/5), Next-event countdown
4. **Finance:** Income & Expenses (minor-unit integers + multi-currency conversion to user's selected currency, default `INR`), Monthly Budgets, Recharts analytics, EMI & Loan calculator
5. **Online Tools (`/tools` — Public + Auth):** Calculator & Percentage Calculator, QR Generator, Password Generator, Unit Converter, Text Utilities, Image Compressor, PDF Merger
6. **AI Assistant:** Gemini / OpenAI / Dev fallback adapter for Chat, Email Writer, Summarizer, Grammar Fix, Notes → Actions, Task Planner + daily `ai_usage` quota
7. **File Manager:** Secure uploads (100 MB Free quota), PDF/Image inline preview, expiring share links
8. **Information Center:** Weather, Currency Exchange Rates, World Clock, Public Holidays, Tech News

---

## Local Setup

### Prerequisites
- **Node.js** `v20+` (tested on `v22.22.0`)
- **Redis** (`redis://127.0.0.1:6379`)
- **MongoDB Atlas** cluster URI

### 1. Backend (`server/`)
```bash
cd server
cp .env.example .env
# Fill in MONGODB_URI, JWT secrets, and optional GEMINI_API_KEY
npm install
npm run dev
```
API runs at `http://localhost:5000` (`GET /api/v1/health`).

### 2. Frontend (`client/`)
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
App runs at `http://localhost:5173`.

---

## Testing & Build

```bash
# Backend unit & integration tests (Node built-in test runner)
cd server && npm test

# Frontend production & PWA build
cd client && npm run build
```

---

## Deployment

- **Frontend:** Deploy `client/` to **Vercel** (uses [client/vercel.json](client/vercel.json) for SPA routing and security headers; set `VITE_API_BASE_URL` or proxy `/api/v1` to your backend URL).
- **Backend:** Deploy `server/` to **Render** using [render.yaml](render.yaml) (set `CLIENT_URL`, `MONGODB_URI`, `REDIS_URL`, `GEMINI_API_KEY`).
