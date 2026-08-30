"""
Gamification routes: XP, level, streak, badges summary.
"""

from flask import Blueprint

from services.gamification import gamification_payload
from .common import login_required, current_user, ok

bp = Blueprint("gamification", __name__, url_prefix="/api/gamification")


@bp.route("", methods=["GET"])
@login_required
def summary():
    return ok(gamification_payload(current_user().id))
