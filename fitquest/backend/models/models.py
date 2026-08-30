"""
Database models for Bharat Fitness.

All tables are defined here using SQLAlchemy ORM so that the schema can be
migrated to PostgreSQL later with minimal changes (change `DATABASE_URL`).
"""

from datetime import datetime

from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


class TimestampMixin:
    """Adds created_at / updated_at timestamps to a model."""

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(
        db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )


class User(db.Model, TimestampMixin):
    """Stores authentication credentials plus basic account info."""

    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    username = db.Column(db.String(80), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)

    # Relationships (lazy loading keeps startup fast).
    profile = db.relationship("UserProfile", backref="user", uselist=False)
    assessment = db.relationship("FitnessAssessment", backref="user", uselist=False)
    workout_completions = db.relationship(
        "WorkoutCompletion", backref="user", cascade="all, delete-orphan"
    )
    challenge_completions = db.relationship(
        "ChallengeCompletion", backref="user", cascade="all, delete-orphan"
    )
    xp = db.relationship("UserXP", backref="user", uselist=False)
    badges = db.relationship("UserBadge", backref="user", cascade="all, delete-orphan")
    posture_sessions = db.relationship(
        "PostureSession", backref="user", cascade="all, delete-orphan"
    )


class UserProfile(db.Model, TimestampMixin):
    """Extended fitness profile filled after registration."""

    __tablename__ = "userprofiles"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), unique=True, nullable=False)

    name = db.Column(db.String(120))
    age = db.Column(db.Integer)
    gender = db.Column(db.String(20))
    height_cm = db.Column(db.Float)
    weight_kg = db.Column(db.Float)
    fitness_level = db.Column(db.String(20), default="Beginner")  # Beginner/Intermediate/Advanced/Bodybuilder
    goal = db.Column(db.String(40), default="General Fitness")
    daily_time = db.Column(db.Integer, default=30)  # minutes
    preferred_activities = db.Column(db.String(255), default="")  # comma-separated


class FitnessAssessment(db.Model, TimestampMixin):
    """Results of the beginner-friendly fitness assessment."""

    __tablename__ = "fitnessassessments"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), unique=True, nullable=False)

    days_per_week = db.Column(db.Integer)
    comfortable_minutes = db.Column(db.Integer)
    pushups = db.Column(db.Boolean, default=False)
    main_goal = db.Column(db.String(40))
    active = db.Column(db.Integer, default=3)  # 1-5 scale

    # Computed scores stored for quick retrieval.
    fitness_score = db.Column(db.Integer, default=0)
    strength_level = db.Column(db.Integer, default=0)
    endurance_level = db.Column(db.Integer, default=0)
    consistency_level = db.Column(db.Integer, default=0)


class Workout(db.Model):
    """Definitions/catalog of workouts and exercises (seed data)."""

    __tablename__ = "workouts"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120))
    category = db.Column(db.String(40))  # warm_up / main / cool_down
    difficulty = db.Column(db.String(20))  # Beginner/Intermediate/Advanced
    goal = db.Column(db.String(40))  # which fitness goal it suits
    minutes = db.Column(db.Integer, default=5)
    exercises = db.Column(db.Text, default="{}")  # JSON list of exercises


class WorkoutCompletion(db.Model, TimestampMixin):
    """Records that a user completed today's generated workout."""

    __tablename__ = "workoutcompletions"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    workout_date = db.Column(db.String(10), nullable=False)  # YYYY-MM-DD
    workout_name = db.Column(db.String(120))
    duration = db.Column(db.Integer, default=0)
    xp_earned = db.Column(db.Integer, default=0)


class DailyChallenge(db.Model):
    """Seed-able daily challenge templates."""

    __tablename__ = "dailychallenges"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(160))
    description = db.Column(db.String(255))
    category = db.Column(db.String(40))
    xp_reward = db.Column(db.Integer, default=100)


class ChallengeCompletion(db.Model, TimestampMixin):
    """Records a user completing a challenge on a given date."""

    __tablename__ = "challengecompletions"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    challenge_id = db.Column(db.Integer, db.ForeignKey("dailychallenges.id"), nullable=False)
    completed_date = db.Column(db.String(10), nullable=False)
    xp_earned = db.Column(db.Integer, default=0)


class UserXP(db.Model, TimestampMixin):
    """Long-lived XP ledger for gamification."""

    __tablename__ = "userxp"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), unique=True, nullable=False)
    total_xp = db.Column(db.Integer, default=0)
    current_streak = db.Column(db.Integer, default=0)
    last_activity_date = db.Column(db.String(10))
    workouts_completed = db.Column(db.Integer, default=0)
    challenges_completed = db.Column(db.Integer, default=0)


class Badge(db.Model):
    """Definitions of badges/achievements."""

    __tablename__ = "badges"

    id = db.Column(db.Integer, primary_key=True)
    key = db.Column(db.String(80), unique=True)
    name = db.Column(db.String(80))
    description = db.Column(db.String(255))
    icon = db.Column(db.String(10))  # emoji
    threshold = db.Column(db.Integer, default=0)


class UserBadge(db.Model, TimestampMixin):
    """Many-to-many join: which badges a user has unlocked."""

    __tablename__ = "userbadges"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    badge_id = db.Column(db.Integer, db.ForeignKey("badges.id"), nullable=False)
    unlocked_at = db.Column(db.DateTime, default=datetime.utcnow)


# Alias table for model import convenience (achievements == badges).
class Achievement(db.Model):
    """Alias view of badges used for the achievements feature."""

    __tablename__ = "achievements"

    id = db.Column(db.Integer, primary_key=True)
    badge_id = db.Column(db.Integer, db.ForeignKey("badges.id"))
    name = db.Column(db.String(80))
    description = db.Column(db.String(255))
    icon = db.Column(db.String(10))


class PostureSession(db.Model, TimestampMixin):
    """Result of an AI posture-coaching exercise session."""

    __tablename__ = "posturesessions"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    exercise = db.Column(db.String(40))
    exercise_name = db.Column(db.String(80))
    total_reps = db.Column(db.Integer, default=0)
    correct_reps = db.Column(db.Integer, default=0)
    incorrect_reps = db.Column(db.Integer, default=0)
    avg_posture_score = db.Column(db.Integer, default=0)
    duration_sec = db.Column(db.Integer, default=0)
    xp_earned = db.Column(db.Integer, default=0)
    completed_at = db.Column(db.DateTime, default=datetime.utcnow)
