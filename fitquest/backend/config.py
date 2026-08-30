"""
Bharat Fitness backend configuration.

This module reads settings from environment variables with sensible
development defaults, so the app runs out of the box locally.

For production, set the environment variables (e.g. DATABASE_URL pointing
at PostgreSQL) without changing any code.
"""

import os


class Config:
    """Base configuration shared by all environments."""

    # Use SQLite by default (development). For PostgreSQL set the
    # DATABASE_URL environment variable, e.g.:
    #   DATABASE_URL=postgresql://user:pass@localhost:5432/fitquest
    SECRET_KEY = os.environ.get("SECRET_KEY", "fitquest-dev-secret-change-me")
    # For PostgreSQL, set DATABASE_URL, e.g.:
    #   postgresql://user:pass@localhost:5432/fitquest
    DATABASE_URL = os.environ.get(
        "DATABASE_URL", "sqlite:///fitquest.db"
    )
    SQLALCHEMY_DATABASE_URI = DATABASE_URL
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # Allow cross-origin requests from the Vite dev server / built app.
    CORS_ORIGINS = os.environ.get(
        "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173,http://localhost:5500"
    ).split(",")

    # JWT-style auth is handled by a lightweight signed token util in
    # services/auth.py; we keep session auth as a simple fallback.
    TOKEN_EXPIRY_HOURS = int(os.environ.get("TOKEN_EXPIRY_HOURS", "24"))

    # A single realm string used when signing tokens (independent helper).
    AUTO_CREATE_DB = True
