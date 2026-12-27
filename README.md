# CampusDrive — College Placement & Recruitment Management Portal

A complete full-stack web application connecting **Students**, **Recruiters**, and **Placement Cell Administrators** for streamlined college campus placements.

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router v7, Axios, Recharts, Lucide Icons
- **Backend:** Node.js, Express.js, Mongoose, JWT, bcryptjs, Multer, Helmet, CORS, Rate Limiting
- **Database:** MongoDB Atlas
- **Deployment:** Frontend on Vercel, Backend on Render

## Features

### Student Portal
- Student registration & JWT login
- Manage academic profile (branch, CGPA, backlogs, skills, LinkedIn/GitHub/Portfolio)
- Secure resume upload, download & deletion (PDF/DOC/DOCX, max 5 MB)
- Search & filter placement drives (type, mode, branch, eligibility-only toggle)
- Automated eligibility checking before applying
- Application status timeline, interview schedule & meeting links, and offer results

### Recruiter Portal
- Company registration & login
- Create and manage job & internship drives with eligibility rules & selection rounds
- Filter applicants by drive and hiring status
- Securely download resumes of applicants who applied to their company only
- Shortlist candidates, schedule interviews with meeting links, extend offers, or update statuses

### Placement Cell Admin Portal
- Real-time placement analytics & interactive charts (Recharts)
- Approve, reject, or close recruiter placement drives
- Manage student and company accounts (activate/deactivate, verify companies)
- Preview & export CSV placement reports (Students, Departments, Drives)
- Broadcast pinned campus announcements & notifications

## Demo Accounts (after seeding)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@campusdrive.edu` | `Admin@1234` |
| **Student** | `aarav.sharma@campusdrive.edu` | `Student@1234` |
| **Recruiter** | `recruiter@novatech.com` | `Recruiter@1234` |

## Local Development

### 1. Backend
```bash
cd backend
cp .env.example .env
# Fill in MONGODB_URI and JWT_SECRET in .env
npm install
npm run seed   # Populates fictional demo data
npm run dev    # Starts API on http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev    # Starts Vite on http://localhost:5173
```

## Testing & Verification
```bash
# Backend API integration tests (uses in-memory MongoDB)
cd backend && npm test

# Frontend production build
cd frontend && npm run build
```

## Deployment
1. **MongoDB Atlas:** Create a cluster, copy the connection string into `MONGODB_URI`.
2. **Backend (Render):** Deploy the `backend/` folder (or use the included `render.yaml` blueprint). Set `MONGODB_URI`, `JWT_SECRET`, and `CORS_ORIGIN` (your Vercel frontend URL).
3. **Frontend (Vercel):** Import the repository with root directory `frontend/`. Set `VITE_API_URL` to `https://<your-render-service>.onrender.com/api`.
