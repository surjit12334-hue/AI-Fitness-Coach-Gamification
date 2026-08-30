"""
AI assistant routes: answer fitness questions.
"""

from flask import Blueprint, request

from models import UserProfile
from ai_engine.assistant import FitnessAssistant
from .common import login_required, current_user, ok, error

bp = Blueprint("assistant", __name__, url_prefix="/api/assistant")

assistant = FitnessAssistant()


@bp.route("", methods=["POST"])
@login_required
def ask():
    data = request.get_json(silent=True) or {}
    question = (data.get("question") or "").strip()
    if not question:
        return error("Please provide a question.")

    profile = UserProfile.query.filter_by(user_id=current_user().id).first()
    profile_data = {
        "name": profile.name if profile else None,
        "goal": profile.goal if profile else None,
        "fitness_level": profile.fitness_level if profile else None,
        "daily_time": profile.daily_time if profile else None,
    }

    reply = assistant.respond(question, profile_data or None)
    return ok({"question": question, "reply": reply})
