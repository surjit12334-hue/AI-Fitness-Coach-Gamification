"""
Workout routes: generate today's workout and record completion.
"""

from datetime import datetime

from flask import Blueprint, request

from models import db, UserProfile, UserXP, WorkoutCompletion
from ai_engine.recommender import WorkoutRecommender
from services.gamification import WORKOUT_XP, award_xp, update_streak, _unlock_badges
from .common import login_required, current_user, ok, error

bp = Blueprint("workout", __name__, url_prefix="/api/workout")

recommender = WorkoutRecommender()


def _profile_data(user_id: int) -> dict:
    profile = UserProfile.query.filter_by(user_id=user_id).first()
    return {
        "fitness_level": profile.fitness_level if profile else "Beginner",
        "goal": profile.goal if profile else "General Fitness",
        "daily_time": profile.daily_time if profile else 30,
        "preferred_activities": (profile.preferred_activities if profile else "") or "",
    }


@bp.route("/today", methods=["GET"])
@login_required
def today():
    user = current_user()
    profile = _profile_data(user.id)
    xp_row = UserXP.query.filter_by(user_id=user.id).first()
    history = xp_row.workouts_completed if xp_row else 0
    workout = recommender.recommend(profile, history_count=history)
    return ok(workout)


@bp.route("/complete", methods=["POST"])
@login_required
def complete():
    user = current_user()
    today = datetime.utcnow().strftime("%Y-%m-%d")

    # Prevent double-counting for the same day.
    done = WorkoutCompletion.query.filter_by(
        user_id=user.id, workout_date=today
    ).first()
    if done:
        return error("You've already completed today's workout. More XP tomorrow!")

    data = request.get_json(silent=True) or {}
    name = data.get("workout_name") or "Personalized Workout"
    duration = int(data.get("duration") or 0)

    # Streak logic + XP.
    update_streak(user.id)
    xp_row = award_xp(user.id, WORKOUT_XP)
    xp_row.workouts_completed = (xp_row.workouts_completed or 0) + 1

    record = WorkoutCompletion(
        user_id=user.id,
        workout_date=today,
        workout_name=name,
        duration=duration,
        xp_earned=WORKOUT_XP,
    )
    db.session.add(record)
    db.session.commit()

    return ok(
        {
            "xp_earned": WORKOUT_XP,
            "workout": {
                "id": record.id,
                "date": today,
                "name": name,
                "duration": duration,
            },
            "bonus_xp": 0,
            "message": f"Workout complete! +{WORKOUT_XP} XP",
        }
    )


@bp.route("/history", methods=["GET"])
@login_required
def history():
    logs = (
        WorkoutCompletion.query.filter_by(user_id=current_user().id)
        .order_by(WorkoutCompletion.workout_date.desc())
        .limit(30)
        .all()
    )
    return ok(
        [
            {
                "id": w.id,
                "date": w.workout_date,
                "name": w.workout_name,
                "duration": w.duration,
                "xp_earned": w.xp_earned,
            }
            for w in logs
        ]
    )
