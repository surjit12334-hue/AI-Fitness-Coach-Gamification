"""Routes package. Blueprints are aggregated here and registered in app.py."""

from .auth_routes import bp as auth_bp
from .profile_routes import bp as profile_bp
from .assessment_routes import bp as assessment_bp
from .workout_routes import bp as workout_bp
from .challenge_routes import bp as challenge_bp
from .gamification_routes import bp as gamification_bp
from .leaderboard_routes import bp as leaderboard_bp
from .progress_routes import bp as progress_bp
from .assistant_routes import bp as assistant_bp
from .posture_routes import bp as posture_bp

ALL_BLUEPRINTS = [
    auth_bp,
    profile_bp,
    assessment_bp,
    workout_bp,
    challenge_bp,
    gamification_bp,
    leaderboard_bp,
    progress_bp,
    assistant_bp,
    posture_bp,
]

__all__ = ["ALL_BLUEPRINTS"]
