"""
AI engine package.

Contains a rule-based recommendation engine and a rule-based assistant.
Both are written behind a thin interface so a machine-learning model or an
LLM API call can be swapped in later without changing the route handlers.
"""

from .recommender import WorkoutRecommender
from .assistant import FitnessAssistant

__all__ = ["WorkoutRecommender", "FitnessAssistant"]
