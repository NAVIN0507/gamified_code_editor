# Gamified Code Editor Platform

A full-stack, LeetCode-style code execution platform built with Next.js and FastAPI.

## Architecture

1. **Frontend**: Next.js (React) application with a fully resizable, professional split-pane UI.
2. **Backend**: FastAPI (Python) service that handles user authentication, problem fetching, and code execution.
3. **Database**: PostgreSQL (via Docker).
4. **Caching**: Redis.

## Quick Start (No Docker Needed)

If you don't want to use Docker, you can run all the services locally natively.

### 1. Setup Backend & Seed Database
Open a terminal and set up the backend virtual environment:

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Seed the local SQLite database with initial problems:
```bash
python seed_db.py
```

Start the backend server:
```bash
uvicorn app.main:app --reload --port 8000
```

### 2. Start the Frontend
Open a new terminal session:
```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:3000/problems` to start coding!

---

## Running with Docker (Recommended for Production)

If you have Docker and Docker Compose installed:

```bash
docker-compose up -d --build
```

This will automatically start PostgreSQL, Redis, the Backend, and the Frontend. The frontend will be available at `http://localhost:3000`.

## Features

- **LeetCode Split Pane UI**: Highly interactive environment with resizable panes.
- **Real-time Code Execution**: Write Python code and have it tested against hidden/visible test cases.
- **Extensible Datastore**: Problems, constraints, and runtime complexities are stored relationally for easy expansion.
