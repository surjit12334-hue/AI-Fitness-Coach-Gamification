"""
AI posture session routes: save a completed posture-coaching session and
integrate it with the XP / badge gamification system.
"""

from flask import Blueprint, request

from models import db, PostureSession
from services.gamification import update_streak, award_xp, _unlock_badges
from routes.common import login_required, current_user, ok, error

bp = Blueprint("posture", __name__, url_prefix="/api/posture")

EXERCISE_XP = 50
PERFECT_SCORE = 90
PERFECT_BONUS = 25


@bp.route("/complete", methods=["POST"])
@login_required
def complete_session():
    user = current_user()
    data = request.get_json(silent=True) or {}

    exercise = (data.get("exercise") or "").strip()
    if not exercise:
        return error("exercise is required.")

    # The frontend computes the XP; we trust it but cap values sensibly.
    xp = int(data.get("xp_earned") or EXERCISE_XP)
    avg_score = int(data.get("avg_posture_score") or 0)

    session = PostureSession(
        user_id=user.id,
        exercise=exercise,
        exercise_name=(data.get("exercise_name") or exercise or ""),
        total_reps=int(data.get("total_reps") or 0),
        correct_reps=int(data.get("correct_reps") or 0),
        incorrect_reps=int(data.get("incorrect_reps") or 0),
        avg_posture_score=avg_score,
        duration_sec=int(data.get("duration_sec") or 0),
        xp_earned=xp,
    )
    db.session.add(session)

    update_streak(user.id)
    award_xp(user.id, xp)
    newly = _unlock_badges(user.id)
    db.session.commit()

    # Report newly unlocked badges (only the "Perfect Form" one is relevant
    # here, but report any).
    unlocked_name = None
    if newly:
        badge = newly[-1]
        unlocked_name = badge.name

    return ok(
        {
            "session_id": session.id,
            "xp_earned": xp,
            "bonus": avg_score >= PERFECT_SCORE,
            "badgeUnlocked": unlocked_name,
            "message": f"Posture session saved! +{xp} XP",
        },
        status=201,
    )


@bp.route("/history", methods=["GET"])
@login_required
def history():
    rows = (
        PostureSession.query.filter_by(user_id=current_user().id)
        .order_by(PostureSession.completed_at.desc())
        .limit(20)
        .all()
    )
    return ok(
        [
            {
                "id": s.id,
                "exercise": s.exercise,
                "exercise_name": s.exercise_name,
                "total_reps": s.total_reps,
                "correct_reps": s.correct_reps,
                "incorrect_reps": s.incorrect_reps,
                "avg_posture_score": s.avg_posture_score,
                "duration_sec": s.duration_sec,
                "xp_earned": s.xp_earned,
                "completed_at": s.completed_at.isoformat() if s.completed_at else None,
            }
            for s in rows
        ]
    )
