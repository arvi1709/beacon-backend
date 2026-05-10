# Beacon Backend

Production-grade Node.js + MongoDB backend for Beacon Classroom Management App.

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Configuration
- Copy `.env.example` to `.env`
- Update with your actual credentials:

#### MongoDB Atlas Setup
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create free account
3. Create a new cluster
4. Click "Connect" → "Drivers" (Node.js)
5. Copy connection string and replace in `.env` with your password

#### Cloudinary Setup
1. Go to [Cloudinary](https://cloudinary.com)
2. Sign up for free account
3. Get Cloud Name, API Key, API Secret from dashboard
4. Add to `.env`

#### JWT Secret
Generate a strong secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Run Development Server
```bash
npm run dev
```

Server will start on `http://localhost:5000`

### 4. Test Health Check
```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{ "message": "Server is running" }
```

## Project Structure
- `config/` — Database and external service configuration
- `controllers/` — Business logic (coming Phase 4)
- `models/` — MongoDB schemas (coming Phase 2)
- `routes/` — API endpoints (coming Phase 3-4)
- `middleware/` — Auth, validation, error handling (coming Phase 3-4)
- `utils/` — Helper functions (coming Phase 5)

## Next Phase
Phase 2: Create all Mongoose models (User, Attendance, Assignment, Submission, Notice)

