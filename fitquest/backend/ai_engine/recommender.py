"""
Rule-based workout recommendation engine.

Generates a personalized daily workout based on:
    * fitness level
    * fitness goal
    * available time
    * preferred activities
    * previous completion history (difficulty progression)

The `WorkoutRecommender` class exposes a single `recommend()` method. A
future ML/LLM-backed implementation can implement the same method signature
and be swapped in here.
"""

import json

# Exercise library keyed by fitness level -> list of {name, sets, reps/units}.
# A boolean-ish difficulty progression uses the completion history to select
# "easy" vs "standard" variants for beginners.
LIBRARY = {
    "Beginner": {
        "Squats": {"sets": 3, "reps": "10 repetitions"},
        "Wall Push-ups": {"sets": 3, "reps": "8 repetitions"},
        "Knee Plank": {"sets": 3, "reps": "20 seconds"},
        "Step-ups": {"sets": 3, "reps": "10 repetitions"},
        "Seated Leg Raises": {"sets": 3, "reps": "12 repetitions"},
        "Arm Circles": {"sets": 2, "reps": "15 repetitions"},
        "Marching in Place": {"sets": 3, "reps": "30 seconds"},
        "Bird Dog": {"sets": 3, "reps": "10 repetitions"},
    },
    "Intermediate": {
        "Squats": {"sets": 4, "reps": "12 repetitions"},
        "Push-ups": {"sets": 3, "reps": "10 repetitions"},
        "Plank": {"sets": 3, "reps": "30 seconds"},
        "Lunges": {"sets": 3, "reps": "12 repetitions"},
        "Glute Bridges": {"sets": 3, "reps": "15 repetitions"},
        "Mountain Climbers": {"sets": 3, "reps": "20 repetitions"},
        "Burpees": {"sets": 3, "reps": "10 repetitions"},
        "Jumping Jacks": {"sets": 3, "reps": "20 repetitions"},
    },
    "Advanced": {
        "Barbell Squats": {"sets": 4, "reps": "12 repetitions"},
        "Diamond Push-ups": {"sets": 4, "reps": "12 repetitions"},
        "Hollow Hold Plank": {"sets": 3, "reps": "45 seconds"},
        "Pistol Squats": {"sets": 3, "reps": "8 repetitions"},
        "Sprint Intervals": {"sets": 5, "reps": "30 seconds"},
        "Box Jumps": {"sets": 4, "reps": "12 repetitions"},
        "Bear Crawls": {"sets": 3, "reps": "20 meters"},
        "Battle Ropes": {"sets": 4, "reps": "30 seconds"},
        "Bench Press": {"sets": 4, "reps": "10 repetitions"},
        "Deadlifts": {"sets": 4, "reps": "8 repetitions"},
        "Barbell Rows": {"sets": 4, "reps": "10 repetitions"},
        "Overhead Press": {"sets": 3, "reps": "10 repetitions"},
    },
    "Bodybuilder": {
        "Barbell Squats": {"sets": 5, "reps": "8 repetitions"},
        "Bench Press": {"sets": 5, "reps": "8 repetitions"},
        "Deadlifts": {"sets": 5, "reps": "5 repetitions"},
        "Barbell Rows": {"sets": 4, "reps": "10 repetitions"},
        "Overhead Press": {"sets": 4, "reps": "8 repetitions"},
        "Bicep Curls": {"sets": 4, "reps": "12 repetitions"},
        "Tricep Dips": {"sets": 4, "reps": "12 repetitions"},
        "Lat Pulldowns": {"sets": 4, "reps": "12 repetitions"},
        "Leg Press": {"sets": 5, "reps": "10 repetitions"},
        "Romanian Deadlifts": {"sets": 4, "reps": "10 repetitions"},
        "Cable Crossover": {"sets": 4, "reps": "15 repetitions"},
        "Shrugs": {"sets": 4, "reps": "15 repetitions"},
    },
}

# Goal-specific emphasis: which exercises to prioritize.
GOAL_EMPHASIS = {
    "General Fitness": ["Squats", "Push-ups", "Plank", "Jumping Jacks"],
    "Strength": ["Squats", "Lunges", "Glute Bridges", "Push-ups"],
    "Endurance": ["Jumping Jacks", "Mountain Climbers", "Running in Place", "High Knees"],
    "Flexibility": ["Cat-Cow", "Downward Dog", "Child's Pose", "Forward Fold"],
    "Weight Management": ["Jumping Jacks", "Burpees", "Mountain Climbers", "Squats"],
    "Muscle Gain": [
        "Bench Press",
        "Deadlifts",
        "Barbell Rows",
        "Overhead Press",
        "Barbell Squats",
        "Bicep Curls",
    ],
}


class WorkoutRecommender:
    """Generates a personalized daily workout plan."""

    def recommend(self, profile: dict, history_count: int = 0) -> dict:
        """
        Build and return a workout dict.

        profile: dict with keys fitness_level, goal, daily_time,
                 preferred_activities.
        history_count: number of workouts the user has completed (used for
                       difficulty progression).
        """
        level = (profile.get("fitness_level") or "Beginner").capitalize()
        if level not in LIBRARY:
            level = "Beginner"
        goal = profile.get("goal") or "General Fitness"
        daily_time = profile.get("daily_time") or 30

        # Difficulty progression: beginners start easy, add reps after a few
        # completed workouts.
        progression = 0
        if level == "Beginner":
            progression = min(history_count, 5)

        base = LIBRARY[level]
        working = {k: dict(v) for k, v in base.items()}
        if progression:
            for ex in working.values():
                if "repetitions" in ex["reps"]:
                    n = int(ex["reps"].split()[0])
                    ex["reps"] = f"{n + progression * 2} repetitions"

        # Pick exercises suited to the goal when possible.
        emphasis = GOAL_EMPHASIS.get(goal, GOAL_EMPHASIS["General Fitness"])
        main_names = [e for e in emphasis if e in working] or list(working.keys())
        # Fill remaining slots from the full list to reach a sensible number.
        rest = [e for e in working if e not in main_names]
        selected = main_names[:4] + rest[:2]

        # Warm-up / cool-down.
        warmup = [
            {"name": "Light Jog / Marching", "sets": 1, "reps": f"{min(daily_time, 5)} minutes"},
            {"name": "Arm Circles", "sets": 1, "reps": "10 repetitions"},
        ]
        cooldown = [
            {"name": "Stretching", "sets": 1, "reps": "Hold 20 seconds each"},
            {"name": "Deep Breathing", "sets": 1, "reps": "5 minutes"},
        ]

        main_exercises = [
            {"name": name, "sets": working[name]["sets"], "reps": working[name]["reps"]}
            for name in selected
        ]

        total_est = warmup[0]["reps"]
        return {
            "name": f"{goal} — {level} Workout",
            "date": self._today(),
            "daily_time": daily_time,
            "fitness_level": level,
            "goal": goal,
            "framework": "rule-based",
            "warm_up": warmup,
            "main_exercises": main_exercises,
            "cool_down": cooldown,
            "duration_estimate": f"~{min(daily_time, 45)} minutes",
        }

    @staticmethod
    def _today() -> str:
        from datetime import datetime

        return datetime.utcnow().strftime("%Y-%m-%d")


def fire_and_forget():  # pragma: no cover - helper only
    pass
