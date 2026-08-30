"""
Gamification service: XP, levels, streaks and badge unlock logic.

XP is awarded for workouts, daily challenges and achievements. A user's
level is derived from cumulative XP using a curve:
    required XP for level L = 150 * L^2
Levels have friendly titles (Beginner, Explorer, ...Champion).
"""

from datetime import datetime

from models import db, UserXP, UserBadge, Badge

# --- Constants (match the spec's suggested rewards) ---
WORKOUT_XP = 50
CHALLENGE_XP = 100
STREAK_7_XP = 250
ACHIEVEMENT_XP = 500

# Friendly level titles, indexed by level starting at 1.
LEVEL_TITLES = [
    "Beginner",
    "Explorer",
    "Challenger",
    "Fitness Warrior",
    "Champion",
    "Legend",
    "Mythic",
    "Immortal",
]

# Badge definitions: key, name, description, emoji.
# threshold values are interpreted by the check functions below.
BADGE_DEFS = [
    {"key": "first_workout", "name": "First Workout", "icon": "🔥",
     "description": "Complete your very first workout"},
    {"key": "streak_3", "name": "3-Day Streak", "icon": "📅",
     "description": "Keep a 3-day workout streak"},
    {"key": "streak_7", "name": "7-Day Streak", "icon": "⚡",
     "description": "Keep a 7-day workout streak"},
    {"key": "challenge_master", "name": "Challenge Master", "icon": "🎯",
     "description": "Complete 5 daily challenges"},
    {"key": "xp_1000", "name": "1,000 XP", "icon": "⭐",
     "description": "Earn a total of 1,000 XP"},
    {"key": "xp_5000", "name": "5,000 XP", "icon": "💎",
     "description": "Earn a total of 5,000 XP"},
    {"key": "consistency", "name": "Consistency Champion", "icon": "🏆",
     "description": "Complete 10 workouts"},
    {"key": "perfect_form", "name": "Perfect Form", "icon": "🧠",
     "description": "Achieve 90%+ posture score in 10 AI posture sessions"},
]


def get_or_create_xp(user_id: int) -> UserXP:
    """Fetch (or create) the XP ledger row for a user."""
    xp = UserXP.query.filter_by(user_id=user_id).first()
    if xp is None:
        xp = UserXP(user_id=user_id, total_xp=0)
        db.session.add(xp)
        db.session.flush()
    return xp


def level_from_xp(xp: int) -> dict:
    """
    Return a dict describing the user's current level and progress.

    Uses curve: cumulative XP for level L = 150 * (L-1)^2 ... small helper.
    Instead use a linear-ish threshold: each level costs +150 more.
    """
    level = 1
    threshold = 150
    remaining = xp
    while remaining >= threshold:
        remaining -= threshold
        level += 1
        threshold += 150  # each next level costs 150 more
    title = LEVEL_TITLES[min(level - 1, len(LEVEL_TITLES) - 1)]
    return {
        "level": level,
        "title": title,
        "current_xp": remaining,
        "threshold": threshold,
        "next_level_xp": threshold,
        "total_xp": xp,
    }


def award_xp(user_id: int, amount: int) -> UserXP:
    """Add XP to a user's ledger and return the row."""
    xp = get_or_create_xp(user_id)
    xp.total_xp += amount
    db.session.flush()
    return xp


def update_streak(user_id: int) -> None:
    """Update the daily streak based on the last activity date."""
    xp = get_or_create_xp(user_id)
    today = datetime.utcnow().strftime("%Y-%m-%d")
    if xp.last_activity_date == today:
        return  # already counted today
    yesterday = datetime.fromtimestamp(
        datetime.utcnow().timestamp() - 86400
    ).strftime("%Y-%m-%d")
    if xp.last_activity_date == yesterday:
        xp.current_streak += 1
        # Bonus every 7th day of a streak.
        if xp.current_streak % 7 == 0:
            xp.total_xp += STREAK_7_XP
    else:
        xp.current_streak = 1
    xp.last_activity_date = today
    db.session.flush()


def _unlock_badges(user_id: int) -> list:
    """
    Evaluate all badge conditions and unlock any that are newly satisfied.
    Returns a list of newly unlocked Badge objects.
    """
    xp = get_or_create_xp(user_id)
    profile = read_profile_bare(user_id)
    streak = xp.current_streak
    total_xp = xp.total_xp
    workouts = xp.workouts_completed
    challenges = xp.challenges_completed

    # Count AI posture sessions with 90%+ posture score.
    from models import PostureSession

    posture_count = PostureSession.query.filter(
        PostureSession.user_id == user_id,
        PostureSession.avg_posture_score >= 90,
    ).count()

    # Perform each check; return True when the unlocked condition holds.
    checks = {
        "first_workout": lambda: workouts >= 1,
        "streak_3": lambda: streak >= 3,
        "streak_7": lambda: streak >= 7,
        "challenge_master": lambda: challenges >= 5,
        "xp_1000": lambda: total_xp >= 1000,
        "xp_5000": lambda: total_xp >= 5000,
        "consistency": lambda: workouts >= 10,
        "perfect_form": lambda: posture_count >= 10,
    }

    owned = {b.badge_id for b in UserBadge.query.filter_by(user_id=user_id).all()}
    newly = []
    for defn in BADGE_DEFS:
        badge = Badge.query.filter_by(key=defn["key"]).first()
        if badge is None or badge.id in owned:
            continue
        if checks.get(defn["key"], lambda: False)():
            UserBadge(user_id=user_id, badge_id=badge.id)
            xp.total_xp += ACHIEVEMENT_XP
            newly.append(badge)
    if newly:
        db.session.flush()
    return newly


def read_profile_bare(user_id: int):
    """Small helper to avoid heavy imports; returns profile fields or None."""
    from models import UserProfile

    return UserProfile.query.filter_by(user_id=user_id).first()


def gamification_payload(user_id: int) -> dict:
    """Build the full gamification summary for a user."""
    _unlock_badges(user_id)
    db.session.commit()
    xp = get_or_create_xp(user_id)
    level_info = level_from_xp(xp.total_xp)

    all_badges = Badge.query.all()
    owned_keys = {
        b.key for b in all_badges
        if b.id in {u.badge_id for u in UserBadge.query.filter_by(user_id=user_id).all()}
    }

    return {
        "xp": xp.total_xp,
        "level": level_info,
        "streak": xp.current_streak,
        "workouts_completed": xp.workouts_completed,
        "challenges_completed": xp.challenges_completed,
        "badges": [
            {
                "id": b.id,
                "key": b.key,
                "name": b.name,
                "description": b.description,
                "icon": b.icon,
                "unlocked": b.key in owned_keys,
            }
            for b in all_badges
        ],
    }
