"""
Seed / demo-data initialisation.

Creates badges, workouts, and a set of realistic demo users (with profiles,
assessments, XP, workout history, challenges and badges) so the app looks
complete and impressive during a hackathon demonstration.

Runs automatically on first startup (see app.py).
"""

import json
import random
from datetime import datetime, timedelta

from models import (
    db,
    User,
    UserProfile,
    FitnessAssessment,
    DailyChallenge,
    UserXP,
    UserBadge,
    Badge,
    WorkoutCompletion,
    ChallengeCompletion,
)
from services.auth import hash_password
from services.gamification import BADGE_DEFS

DEMO_PASSWORD = "demo1234"


def _seed_badges() -> None:
    existing = {b.key for b in Badge.query.all()}
    added = False
    for d in BADGE_DEFS:
        if d["key"] not in existing:
            db.session.add(Badge(**d))
            added = True
    if added:
        db.session.commit()


def _seed_challenges() -> None:
    if DailyChallenge.query.count() == 0:
        pool = [
            {"title": "Complete a 15-minute workout", "description": "Any movement counts — cardio, strength or a walk.", "category": "Workout", "xp_reward": 100},
            {"title": "Walk 5,000 steps", "description": "Hit 5,000 steps today to keep moving.", "category": "Activity", "xp_reward": 100},
            {"title": "Perform 30 squats", "description": "Break them into sets throughout the day.", "category": "Strength", "xp_reward": 100},
            {"title": "Complete a stretching session", "description": "Dedicate 10 minutes to stretching and mobility.", "category": "Flexibility", "xp_reward": 100},
            {"title": "Maintain a 3-day workout streak", "description": "Keep your streak alive for 3 consecutive days.", "category": "Consistency", "xp_reward": 150},
            {"title": "Drink 8 glasses of water", "description": "Hydration is a key part of recovery.", "category": "Wellness", "xp_reward": 100},
            {"title": "Do a 10-minute core circuit", "description": "Planks, crunches and leg raises to strengthen your core.", "category": "Strength", "xp_reward": 100},
            {"title": "Reach 7,000 steps", "description": "Push yourself a little further today.", "category": "Activity", "xp_reward": 120},
            {"title": "Take a 20-minute walk", "description": "A brisk walk is a perfect active recovery.", "category": "Activity", "xp_reward": 100},
        ]
        for c in pool:
            db.session.add(DailyChallenge(**c))
        db.session.commit()


def _seed_demo_users() -> None:
    """Create demo accounts with varied XP and histories."""
    if User.query.filter_by(username="demo").first():
        return  # already seeded

    demo_users = [
        {"username": "demo", "email": "demo@bharatfitness.app", "name": "Alex Demo", "level": "Beginner",
         "goal": "General Fitness", "time": 30, "xp": 340, "age": 20, "streak": 2},
        {"username": "sam_runs", "email": "sam@bharatfitness.app", "name": "Sam Rivera", "level": "Intermediate",
         "goal": "Endurance", "time": 45, "xp": 1520, "age": 22, "streak": 6},
        {"username": "priya_fit", "email": "priya@bharatfitness.app", "name": "Priya Shah", "level": "Advanced",
         "goal": "Strength", "time": 60, "xp": 5210, "age": 24, "streak": 12},
        {"username": "mark_gym", "email": "mark@bharatfitness.app", "name": "Mark Chen", "level": "Intermediate",
         "goal": "Weight Management", "time": 30, "xp": 2810, "age": 21, "streak": 4},
        {"username": "lena_yoga", "email": "lena@bharatfitness.app", "name": "Lena Ortiz", "level": "Beginner",
         "goal": "Flexibility", "time": 15, "xp": 890, "age": 19, "streak": 3},
        {"username": "tunde_power", "email": "tunde@bharatfitness.app", "name": "Tunde Abara", "level": "Advanced",
         "goal": "Strength", "time": 60, "xp": 4100, "age": 25, "streak": 8},
        {"username": "mia_steady", "email": "mia@bharatfitness.app", "name": "Mia Johnson", "level": "Intermediate",
         "goal": "General Fitness", "time": 45, "xp": 1980, "age": 23, "streak": 10},
        {"username": "leo_builder", "email": "leo@bharatfitness.app", "name": "Leo Martins", "level": "Advanced",
         "goal": "Weight Management", "time": 45, "xp": 6400, "age": 26, "streak": 15},
    ]

    today = datetime.utcnow()
    badges_all = {b.key: b for b in Badge.query.all()}

    for u in demo_users:
        user = User(
            email=u["email"],
            username=u["username"],
            password_hash=hash_password(DEMO_PASSWORD),
        )
        db.session.add(user)
        db.session.flush()

        db.session.add(
            UserProfile(
                user_id=user.id,
                name=u["name"],
                age=u["age"],
                gender="Other",
                height_cm=170.0,
                weight_kg=65.0,
                fitness_level=u["level"],
                goal=u["goal"],
                daily_time=u["time"],
                preferred_activities="Running,Strength,Flexibility",
            )
        )

        db.session.add(
            FitnessAssessment(
                user_id=user.id,
                days_per_week=4,
                comfortable_minutes=u["time"],
                pushups=u["level"] in ("Intermediate", "Advanced"),
                main_goal=u["goal"],
                active=4 if u["level"] != "Beginner" else 3,
                fitness_score=72 if u["level"] != "Beginner" else 40,
                strength_level=20 if u["level"] != "Beginner" else 10,
                endurance_level=20 if u["level"] != "Beginner" else 15,
                consistency_level=18 if u["level"] != "Beginner" else 10,
            )
        )

        xp_row = UserXP(
            user_id=user.id,
            total_xp=u["xp"],
            current_streak=u["streak"],
            last_activity_date=today.strftime("%Y-%m-%d"),
            workouts_completed=random.randint(5, 30),
            challenges_completed=random.randint(2, 15),
        )
        db.session.add(xp_row)

        # Unlock badges appropriate to the user's XP.
        unlocked = []
        if u["xp"] >= 1000:
            unlocked += ["first_workout", "streak_3", "challenge_master"]
        if u["xp"] >= 5000:
            unlocked += ["xp_1000", "consistency", "streak_7"]
        if u["xp"] >= 2000:
            unlocked += ["first_workout", "streak_3"]
        for key in dict.fromkeys(unlocked):
            b = badges_all.get(key)
            if b:
                db.session.add(UserBadge(user_id=user.id, badge_id=b.id))

        # Workout history over the past 10 days.
        history_days = random.randint(5, 9)
        for i in range(1, history_days + 1):
            day = today - timedelta(days=i)
            db.session.add(
                WorkoutCompletion(
                    user_id=user.id,
                    workout_date=day.strftime("%Y-%m-%d"),
                    workout_name=f"{u['goal']} Workout",
                    duration=u["time"],
                    xp_earned=random.choice([50, 50, 100]),
                )
            )

        # Challenge completions.
        for i in range(1, min(u["xp"] // 200, 5)):
            day = today - timedelta(days=i * 2)
            ch = DailyChallenge.query.offset((i - 1) % max(1, DailyChallenge.query.count())).first()
            if ch:
                db.session.add(
                    ChallengeCompletion(
                        user_id=user.id,
                        challenge_id=ch.id,
                        completed_date=day.strftime("%Y-%m-%d"),
                        xp_earned=ch.xp_reward,
                    )
                )

    db.session.commit()


def seed_all() -> None:
    """Run all seed routines. Safe to call multiple times (idempotent)."""
    _seed_badges()
    _seed_challenges()
    _seed_demo_users()


def demo_account_hint() -> str:
    return f"Demo login: username 'demo' / password '{DEMO_PASSWORD}'"
