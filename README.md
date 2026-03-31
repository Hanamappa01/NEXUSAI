# NexusAI Monorepo

This repo combines the `aaa` React frontend with the `NEXUSAI` FastAPI backend.

## Structure
- `backend/`: FastAPI API (MongoDB + SerpAPI)
- `src/`, `public/`: React + Vite frontend

## Quick Start

### Backend
```powershell
cd d:\aaa\backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Set environment variables in `d:\aaa\backend\.env` (MongoDB and SerpAPI).

### Frontend
```powershell
cd d:\aaa
npm install
npm run dev
```

Vite proxies `/api` to `http://localhost:8000` for local development.

## API Endpoints
- `POST /api/signup`
- `POST /api/login`
- `POST /api/auto-match` (multipart resume upload)
