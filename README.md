## NeoConnect – Staff Feedback & Complaint Platform

NeoConnect is a full-stack assignment implementation of a staff feedback and complaint management platform, built to the provided use case.

### Tech Stack

- **Frontend**: Next.js (App Router, TypeScript), React, Tailwind CSS
- **UI**: Tailwind utility classes with shadcn-style components
- **Backend**: Node.js, Express.js
- **Database**: MongoDB via Mongoose
- **Auth**: JWT-based authentication with role checks per API route

### Project Structure

- `backend/` – Express API, MongoDB models, JWT auth, escalation job
- `frontend/` – Next.js app with staff submission form, public hub, dashboards
- `.env.example` – Sample environment variables (copy to `.env` and adjust)

### Getting Started

1. **Clone and install root deps**

```bash
cd neostats_assignment
npm install
```

2. **Configure environment**

Copy `.env.example` to `.env` in the project root and update values as needed:

```bash
cp .env.example .env
```

Make sure `MONGODB_URI` points to a running MongoDB instance.

3. **Install backend & frontend deps (already run in this repo, but safe to repeat)**

```bash
cd backend
npm install

cd ../frontend
npm install
```

4. **Run backend**

```bash
cd backend
npm run dev
```

Backend starts on `http://localhost:4000` with API under `/api`.

5. **Run frontend**

```bash
cd frontend
npm run dev
```

Frontend starts on `http://localhost:3000`.

### Seeded Admin User

On first backend start, an initial admin user is created (for local/dev only):

- Email: `admin@neoconnect.local` (configurable via `INIT_ADMIN_EMAIL`)
- Password: `admin123` (configurable via `INIT_ADMIN_PASSWORD`)

Use this account to log in at `/login` and create additional users (staff, secretariat, case managers) via the `/api/auth/users` admin endpoint.

### Key Features Implemented

- **Submission Form (Staff)**
  - Category, department, location, severity
  - Anonymous toggle
  - File upload (photo/PDF) via Express + Multer
  - Unique tracking IDs in `NEO-YYYY-XXX` format

- **Case Management**
  - Secretariat inbox (`/api/cases/inbox`) and dashboard UI (`/dashboard`)
  - Assign to Case Manager, update status, add notes
  - Case Manager “my cases” endpoint (`/api/cases/my`)
  - 7-working-day escalation job using `node-cron`

- **Public Hub (`/hub`)**
  - Quarterly digest of resolved cases
  - Impact tracking table (what was raised → what changed)
  - Minutes archive listing uploaded PDFs

- **Polling System**
  - Create polls (`/api/polls`) for Secretariat/Admin
  - Staff vote once per poll (`/api/polls/:id/vote`)
  - Results returned with per-option vote counts (can be charted on the frontend)

- **Analytics Dashboard**
  - Aggregations by status, category, department (`/api/analytics/overview`)
  - Hotspot detection for department/category combos with ≥ 5 cases

### Notes

- All sensitive config lives in `.env` (Mongo URI, JWT secret, initial admin creds, ports).
- JWT token is stored on the frontend in `localStorage` to persist login across refreshes.
- API routes enforce role checks for Secretariat, Case Managers, Admins, and Staff.

