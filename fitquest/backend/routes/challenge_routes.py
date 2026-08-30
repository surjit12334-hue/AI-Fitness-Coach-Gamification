"""
Daily challenges routes: list today's challenges and mark them complete.
"""

from datetime import datetime
import random

from flask import Blueprint, request

from models import (
    db,
    DailyChallenge,
    ChallengeCompletion,
    UserXP,
)
from services.gamification import CHALLENGE_XP, award_xp, update_streak
from .common import login_required, current_user, ok, error

bp = Blueprint("challenges", __name__, url_prefix="/api/challenges")

CHALLENGE_POOL = [
    {"title": "Complete a 15-minute workout", "description": "Any movement counts — cardio, strength or a walk.", "category": "Workout", "xp_reward": 100},
    {"title": "Walk 5,000 steps", "description": "Hit 5,000 steps today to keep moving.", "category": "Activity", "xp_reward": 100},
    {"title": "Perform 30 squats", "description": "Break them into sets throughout the day.", "category": "Strength", "xp_reward": 100},
    {"title": "Complete a stretching session", "description": "Dedicate 10 minutes to stretching and mobility.", "category": "Flexibility", "xp_reward": 100},
    {"title": "Maintain a 3-day workout streak", "description": "Keep your streak alive for 3 consecutive days.", "category": "Consistency", "xp_reward": 150},
    {"title": "Drink 8 glasses of water", "description": "Hydration is a key part of recovery.", "category": "Wellness", "xp_reward": 100},
    {"title": "Do a 10-minute core circuit", "description": "Planks, crunches and leg raises to strengthen your core.", "category": "Strength", "xp_reward": 100},
    {"title": "Reach 7,000 steps", "description": "Push yourself a little further today.", "category": "Activity", "xp_reward": 120},
    {"title": "Take a 20-minute walk", "description": "A brisk walk is a perfect active recovery.", "category": "Activity", "xp_reward": 100},
]

# Count of challenges shown per day.
CHALLENGES_PER_DAY = 4


def _seed_challenges_if_empty() -> None:
    if DailyChallenge.query.count() == 0:
        for c in CHALLENGE_POOL:
            db.session.add(DailyChallenge(**c))
        db.session.commit()


def _today() -> str:
    return datetime.utcnow().strftime("%Y-%m-%d")


def _completed_ids(user_id: int) -> set:
    rows = ChallengeCompletion.query.filter_by(
        user_id=user_id, completed_date=_today()
    ).all()
    return {r.challenge_id for r in rows}


@bp.route("", methods=["GET"])
@login_required
def list_challenges():
    user = current_user()
    _seed_challenges_if_empty()
    completed = _completed_ids(user.id)

    # Deterministic pick for today based on the date so it's stable across calls.
    day_num = int(_today().replace("-", ""))
    random.seed(day_num)
    chosen = random.sample(CHALLENGE_POOL, min(CHALLENGES_PER_DAY, len(CHALLENGE_POOL)))
    random.seed()

    challenges = []
    for c in chosen:
        # Map template onto a DailyChallenge row id for stable completions.
        row = DailyChallenge.query.filter_by(title=c["title"]).first()
        challenges.append(
            {
                "id": row.id if row else -1,
                "title": c["title"],
                "description": c["description"],
                "category": c["category"],
                "xp_reward": c["xp_reward"],
                "completed": row.id in completed if row else False,
            }
        )
    return ok({"date": _today(), "challenges": challenges})


@bp.route("/<int:challenge_id>/complete", methods=["POST"])
@login_required
def complete_challenge(challenge_id: int):
    user = current_user()
    row = DailyChallenge.query.get(challenge_id)
    if row is None:
        return error("Challenge not found.", 404)

    dup = ChallengeCompletion.query.filter_by(
        user_id=user.id, challenge_id=challenge_id, completed_date=_today()
    ).first()
    if dup:
        return error("You've already completed this challenge today.")

    record = ChallengeCompletion(
        user_id=user.id,
        challenge_id=challenge_id,
        completed_date=_today(),
        xp_earned=row.xp_reward,
    )
    db.session.add(record)
    update_streak(user.id)
    xp_row = award_xp(user.id, row.xp_reward)
    xp_row.challenges_completed = (xp_row.challenges_completed or 0) + 1
    db.session.commit()

    return ok(
        {
            "xp_earned": row.xp_reward,
            "message": f"Challenge complete! +{row.xp_reward} XP",
        }
    )
