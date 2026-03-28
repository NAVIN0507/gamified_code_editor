from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routes import auth, problems, submissions, organizations, teacher, leaderboard
from .database import Base, engine

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Gamified Competitive Coding Platform")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(organizations.router)
app.include_router(problems.router)
app.include_router(submissions.router)
app.include_router(teacher.router)
app.include_router(leaderboard.router)

@app.get("/health")
def health():
    return {"status": "ok"}
