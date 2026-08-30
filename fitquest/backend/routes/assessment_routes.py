"""
Fitness assessment routes: compute and store a fitness score.

Answers are converted into a score out of 100 and broken into
strength / endurance / consistency sub-scores.
"""

from flask import Blueprint, request

from models import db, FitnessAssessment
from .common import login_required, current_user, ok, error

bp = Blueprint("assessment", __name__, url_prefix="/api/assessment")


def compute_score(data: dict) -> dict:
    """Compute sub-scores from assessment answers (0-25 each, total 100)."""

    # Consistency: days per week (0-7).
    days = int(data.get("days_per_week") or 0)
    consistency = min(25, round(days / 7 * 25))

    # Endurance: comfortable minutes.
    mins = int(data.get("comfortable_minutes") or 0)
    endurance = min(25, round(mins / 60 * 25))

    # Strength: pushups ability contributes.
    pushups = (
        data.get("can_pushups")
        if "can_pushups" in data
        else data.get("pushups", False)
    )
    strength = min(25, round(18 + (5 if pushups else 0))) if pushups else 12

    # Activity level (1-5 scale).
    active = int(data.get("active") or 3)
    activity_score = min(25, round(active / 5 * 25))

    fitness = consistency + endurance + strength + activity_score

    # Derive a human fitness level label.
    if fitness >= 75:
        level = "Advanced"
    elif fitness >= 45:
        level = "Intermediate"
    else:
        level = "Beginner"

    return {
        "fitness_score": round(fitness),
        "strength_level": strength,
        "endurance_level": endurance,
        "consistency_level": consistency,
        "fitness_level": level,
    }


@bp.route("", methods=["POST"])
@login_required
def submit_assessment():
    data = request.get_json(silent=True) or {}
    user = current_user()

    assessment = FitnessAssessment.query.filter_by(user_id=user.id).first()
    if assessment is None:
        assessment = FitnessAssessment(user_id=user.id)
        db.session.add(assessment)

    assessment.days_per_week = int(data.get("days_per_week") or 0)
    assessment.comfortable_minutes = int(data.get("comfortable_minutes") or 0)
    assessment.pushups = bool(data.get("can_pushups", data.get("pushups", False)))
    assessment.main_goal = data.get("main_goal") or "General Fitness"
    assessment.active = int(data.get("active") or 3)

    scores = compute_score(data)
    assessment.fitness_score = scores["fitness_score"]
    assessment.strength_level = scores["strength_level"]
    assessment.endurance_level = scores["endurance_level"]
    assessment.consistency_level = scores["consistency_level"]

    db.session.commit()

    return ok(
        {
            **scores,
            "assessment_id": assessment.id,
            "answers": {
                "days_per_week": assessment.days_per_week,
                "comfortable_minutes": assessment.comfortable_minutes,
                "can_pushups": assessment.pushups,
                "main_goal": assessment.main_goal,
                "active": assessment.active,
            },
        }
    )


@bp.route("", methods=["GET"])
@login_required
def get_assessment():
    assessment = FitnessAssessment.query.filter_by(user_id=current_user().id).first()
    if assessment is None:
        return ok(None)
    scores = {
        "fitness_score": assessment.fitness_score,
        "strength_level": assessment.strength_level,
        "endurance_level": assessment.endurance_level,
        "consistency_level": assessment.consistency_level,
    }
    return ok(
        {
            **scores,
            "fitness_level": _label(assessment.fitness_score),
            "assessment_id": assessment.id,
        }
    )


def _label(score: int) -> str:
    if score >= 75:
        return "Advanced"
    if score >= 45:
        return "Intermediate"
    return "Beginner"
