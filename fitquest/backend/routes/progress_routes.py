"""
Progress routes: analytics for the dashboard.

Provides weekly activity, XP growth and workout completion rate, computed
from the current user's recorded completions.
"""

from datetime import datetime, timedelta

from flask import Blueprint

from models import WorkoutCompletion, ChallengeCompletion, UserXP
from services.gamification import level_from_xp
from .common import login_required, current_user, ok

bp = Blueprint("progress", __name__, url_prefix="/api/progress")


def _last_n_days(n: int):
    """Return a list of the last n YYYY-MM-DD date strings (oldest first)."""
    base = datetime.utcnow()
    days = []
    for i in range(n - 1, -1, -1):
        days.append((base - timedelta(days=i)).strftime("%Y-%m-%d"))
    return days


@bp.route("", methods=["GET"])
@login_required
def progress():
    user = current_user()
    xp_row = UserXP.query.filter_by(user_id=user.id).first()

    days = _last_n_days(14)
    workout_by_day = {
        day: 0 for day in days
    }
    challenge_by_day = {
        day: 0 for day in days
    }

    w = WorkoutCompletion.query.filter_by(user_id=user.id).all()
    for record in w:
        if record.workout_date in workout_by_day:
            workout_by_day[record.workout_date] += 1

    c = ChallengeCompletion.query.filter_by(user_id=user.id).all()
    for record in c:
        if record.completed_date in challenge_by_day:
            challenge_by_day[record.completed_date] += 1

    # XP growth: cumulative XP up to each day (using workout+challenge xp).
    cumulative = []
    running = 0
    # Merge events by date.
    events = {}
    for record in w:
        events.setdefault(record.workout_date, 0)
        events[record.workout_date] += record.xp_earned or 0
    for record in c:
        events.setdefault(record.completed_date, 0)
        events[record.completed_date] += record.xp_earned or 0
    for day in days:
        running += events.get(day, 0)
        cumulative.append({"date": day, "xp": running})

    active_days = sum(1 for v in workout_by_day.values() if v > 0)
    total_workouts = len(w)
    completion_rate = round((active_days / len(days)) * 100) if days else 0

    level_info = level_from_xp(xp_row.total_xp if xp_row else 0)

    return ok(
        {
            "weekly_activity": [
                {"date": day, "workouts": workout_by_day[day], "challenges": challenge_by_day[day]}
                for day in days
            ],
            "xp_growth": cumulative,
            "completion_rate": completion_rate,
            "active_days": active_days,
            "total_workouts": total_workouts,
            "total_challenges": xp_row.challenges_completed if xp_row else 0,
            "total_xp": xp_row.total_xp if xp_row else 0,
            "streak": xp_row.current_streak if xp_row else 0,
            "level": level_info,
        }
    )
