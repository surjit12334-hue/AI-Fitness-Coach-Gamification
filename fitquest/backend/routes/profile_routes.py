"""
Fitness profile routes: GET / POST / PUT.
"""

from flask import Blueprint, request

from models import db, UserProfile
from .common import login_required, current_user, ok, error

bp = Blueprint("profile", __name__, url_prefix="/api/profile")

ALLOWED = {
    "name": str,
    "age": int,
    "gender": str,
    "height_cm": float,
    "weight_kg": float,
    "fitness_level": str,
    "goal": str,
    "daily_time": int,
    "preferred_activities": str,
}


def _profile_dict(p: UserProfile) -> dict:
    return {
        "id": p.id,
        "name": p.name,
        "age": p.age,
        "gender": p.gender,
        "height_cm": p.height_cm,
        "weight_kg": p.weight_kg,
        "fitness_level": p.fitness_level,
        "goal": p.goal,
        "daily_time": p.daily_time,
        "preferred_activities": p.preferred_activities,
    }


def _apply(data: dict, profile: UserProfile) -> None:
    """Apply allowed fields from the request dict onto a profile."""
    for key, conv in ALLOWED.items():
        if key in data and data[key] is not None:
            try:
                value = conv(data[key])
                if key == "age" and value < 5:
                    value = 5
                setattr(profile, key, value)
            except (TypeError, ValueError):
                continue


@bp.route("", methods=["GET"])
@login_required
def get_profile():
    profile = UserProfile.query.filter_by(user_id=current_user().id).first()
    if profile is None:
        return ok(None)
    return ok(_profile_dict(profile))


@bp.route("", methods=["POST"])
@login_required
def create_profile():
    user = current_user()
    if UserProfile.query.filter_by(user_id=user.id).first():
        return error("Profile already exists. Use PUT to update.", 409)
    profile = UserProfile(user_id=user.id)
    _apply(request.get_json(silent=True) or {}, profile)
    db.session.add(profile)
    db.session.commit()
    return ok(_profile_dict(profile), status=201)


@bp.route("", methods=["PUT"])
@login_required
def update_profile():
    user = current_user()
    profile = UserProfile.query.filter_by(user_id=user.id).first()
    if profile is None:
        return error("No profile found. Create one first.", 404)
    _apply(request.get_json(silent=True) or {}, profile)
    db.session.commit()
    return ok(_profile_dict(profile))
