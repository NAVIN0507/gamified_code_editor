from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from .. import models
from ..dependencies import get_db
from .auth import get_current_user
from collections import defaultdict

router = APIRouter(prefix="/leaderboard", tags=["leaderboard"])

@router.get("/")
def get_leaderboard(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Get all students in the same organization
    students = db.query(models.User).filter(
        models.User.organization_id == current_user.organization_id,
        models.User.role == "student"
    ).all()
    
    student_map = {st.id: st for st in students}
    if not student_map:
        return []

    # Get all submissions for these students
    submissions = db.query(models.Submission).filter(
        models.Submission.user_id.in_(student_map.keys())
    ).order_by(models.Submission.created_at.asc()).all()
    
    # Calculate stats per user
    user_stats = defaultdict(lambda: {"solved": 0, "total_attempts": 0, "problems": set(), "badges": []})
    
    attempts_per_problem = defaultdict(lambda: defaultdict(int)) # user_id -> problem_id -> count
    
    for sub in submissions:
        uid = sub.user_id
        pid = sub.problem_id
        
        # If already solved, ignore further submissions for attempts count
        if pid in user_stats[uid]["problems"]:
            continue
            
        attempts_per_problem[uid][pid] += 1
        
        if sub.verdict == "CORRECT":
            user_stats[uid]["solved"] += 1
            user_stats[uid]["total_attempts"] += attempts_per_problem[uid][pid]
            user_stats[uid]["problems"].add(pid)
            
            # Basic badges
            if user_stats[uid]["solved"] == 1:
                user_stats[uid]["badges"].append("First Blood")
            if user_stats[uid]["solved"] == 5:
                user_stats[uid]["badges"].append("High Five")
            if attempts_per_problem[uid][pid] == 1:
                user_stats[uid]["badges"].append("One Shot Match")

    # Format response and sort
    # Sort criteria: Solved (Descending), Total Attempts (Ascending)
    leaderboard = []
    for uid, stats in user_stats.items():
        leaderboard.append({
            "user_id": uid,
            "name": student_map[uid].name,
            "solved": stats["solved"],
            "total_attempts": stats["total_attempts"],
            "badges": list(set(stats["badges"])) # unique badges
        })
        
    leaderboard.sort(key=lambda x: (-x["solved"], x["total_attempts"]))
    
    # Add rank
    for i, entry in enumerate(leaderboard):
        entry["rank"] = i + 1
        
    return leaderboard
