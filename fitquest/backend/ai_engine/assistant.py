"""
Rule-based AI fitness assistant.

Answers common fitness questions with intelligent, personalized responses.
The `respond()` method is the single entry point; swapping in an LLM API
later only requires re-implementing `respond()` with the same signature.
"""

import random


class FitnessAssistant:
    """Answer fitness questions using rules over the user's profile."""

    def respond(self, question: str, profile: dict = None) -> str:
        """
        Return an assistant reply for `question`.

        profile (optional): dict with name, goal, fitness_level, daily_time.
        """
        q = (question or "").lower().strip()
        name = (profile or {}).get("name") or ""
        goal = (profile or {}).get("goal") or "General Fitness"
        level = (profile or {}).get("fitness_level") or "Beginner"

        greeting = f"Hey {name}! " if name else "Hey! "

        # --- Time-limited requests ---
        if "20 minute" in q or "only have 20" in q or "short" in q:
            return (
                f"{greeting}No problem — a 20-minute session still counts! "
                "Do 3 minutes of light warm-up, then circuit of squats, "
                "push-ups and planks (3 rounds, 30s work each), and finish "
                "with 2 minutes of stretching. Perfect high-effort short workout."
            )
        if "10 minute" in q or "very little time" in q:
            return (
                f"{greeting}That's doable! 1 min warm-up, 8 minutes of bodyweight "
                "circuit (squats, push-ups, mountain climbers at your own pace), "
                "and 1 minute cool-down. Short but effective."
            )

        # --- Easy workout ---
        if "easy" in q or "light" in q or "gentle" in q:
            return (
                f"{greeting}Sure — keep it light and focus on form. "
                "March in place, wall push-ups, and seated leg raises "
                "for 3 rounds. Listen to your body and stop if anything hurts."
            )

        # --- Completions easily (progress) ---
        if "completed" in q and "easily" in q:
            return (
                f"{greeting}That's great progress! For a {level.lower()} profile, "
                f"we can bump up the difficulty next time — add a few more reps or "
                f"one more set. Consistency like this will move you up a level soon."
            )

        # --- Stamina / endurance ---
        if "stamina" in q or "endurance" in q:
            return (
                f"{greeting}To build stamina toward your {goal.lower()} goal, add "
                "steady cardio 20-30 min (brisk walking, cycling) and interval "
                "sessions twice a week. Consistency beats intensity at first."
            )

        # --- Strength ---
        if "strength" in q or "muscle" in q or "strong" in q:
            return (
                f"{greeting}For strength, focus on compound moves like squats, "
                "push-ups and lunges, 3-4 sets each, and eat enough protein. "
                f"At your {level.lower()} level, bodyweight training is perfect to start."
            )

        # --- Weight / fat loss ---
        if "lose" in q or "weight" in q or "fat" in q:
            return (
                f"{greeting}Weight management combines workouts with nutrition. "
                "Keep moving daily (even a 15-min walk counts), stay in a mild "
                "calorie deficit, and prioritize protein and sleep. I'll keep your "
                "workouts varied so you stay consistent."
            )

        # --- Motivation ---
        if "motivat" in q or "give up" in q or "tired" in q:
            return (
                f"{greeting}Everyone has tough days. Even a 10-minute walk keeps "
                "your streak alive and your habit strong. Small consistent efforts "
                "compound — show up today and thank yourself tomorrow."
            )

        # --- Routine / plan ---
        if "plan" in q or "routine" in q or "start" in q:
            return (
                f"{greeting}Here's your plan: aim for 3-5 sessions a week at "
                f"~30-45 minutes. Mix cardio and strength, include rest days, and "
                "let me generate today's workout when you're ready."
            )

        # --- Fallback ---
        fallback = [
            "Great question! Focus on consistency, proper form, and giving your body rest.",
            "I'd recommend starting with shorter, manageable sessions and building up gradually.",
            "Hydration, sleep, and nutrition matter as much as the workout itself.",
            f"Based on your {goal.lower()} goal, keep workouts varied and track your progress daily.",
        ]
        return f"{greeting}{random.choice(fallback)}"
