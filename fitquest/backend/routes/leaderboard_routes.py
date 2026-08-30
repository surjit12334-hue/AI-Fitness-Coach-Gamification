"""
Leaderboard routes: rank users by XP with filters (global, college, team, weekly).
"""

from flask import Blueprint, request

from models import User, UserXP, db
from services.gamification import level_from_xp
from .common import login_required, current_user, ok

bp = Blueprint("leaderboard", __name__, url_prefix="/api/leaderboard")

# Simple per-user grouping for demo filters. In a real deployment these would
# be proper relationship fields; here we derive groups deterministically.
COLLEGES = ["Central University", "Northfield College", "Tech Institute", "East Side College"]
TEAMS = ["Team Alpha", "Team Beast", "Team Phoenix", "Team Raptors"]


def _group_for(username: str, kind: str) -> str:
    seed = sum(ord(c) for c in username)
    if kind == "college":
        return COLLEGES[seed % len(COLLEGES)]
    if kind == "team":
        return TEAMS[seed % len(TEAMS)]
    return "Global"


@bp.route("", methods=["GET"])
@login_required
def leaderboard():
    current = current_user()
    scope = (request.args.get("filter") or "global").lower()
    user_group = _group_for(current.username, scope)

    rows = (
        db.session.query(User.id, User.username, UserXP.total_xp, UserXP.current_streak)
        .join(UserXP, UserXP.user_id == User.id)
        .order_by(UserXP.total_xp.desc())
        .all()
    )

    entries = []
    for rank, (uid, uname, xp, streak) in enumerate(rows, start=1):
        # For college/team filters keep only the current user's group, but
        # for demo vibrancy include everyone when the filter doesn't apply
        # to demo users -- we apply group gating only to the request scope.
        if scope in ("college", "team"):
            if _group_for(uname, scope) != user_group:
                continue
        level = level_from_xp(xp or 0)
        entries.append(
            {
                "rank": None,  # assigned below after filtering
                "username": uname,
                "xp": xp or 0,
                "level": level["level"],
                "streak": streak or 0,
                "group": user_group,
                "is_me": uid == current.id,
            }
        )

    for pos, entry in enumerate(entries, start=1):
        entry["rank"] = pos

    # Determine grouping label for the response.
    if scope == "college":
        label = user_group
    elif scope == "team":
        label = user_group
    else:
        label = "Global"
        # For global, keep every user (entries already includes everyone).

    return ok(
        {
            "filter": scope,
            "group": label,
            "leaderboard": entries,
            "current_user": {
                "username": current.username,
                "group": user_group if scope in ("college", "team") else "Global",
            },
        }
    )
