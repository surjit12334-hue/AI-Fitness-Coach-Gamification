"""
Authentication service.

Provides password hashing and a lightweight signed token mechanism so the
frontend can authenticate API calls without maintaining server sessions.
Uses only standard-library `hashlib` and `hmac` (no paid/external services).

The token format is:  <user_id>.<expiry_epoch>.<hmac_signature>
"""

import hashlib
import hmac
import json
import time

from flask import current_app

from models import User


def hash_password(password: str) -> str:
    """Return a salted hash of the password using PBKDF2 via hashlib."""
    salt = hashlib.sha256(password.encode()).hexdigest()
    dk = hashlib.pbkdf2_hmac(
        "sha256", password.encode(), salt.encode(), 100_000
    )
    return f"{salt}${dk.hex()}"


def verify_password(password: str, stored: str) -> bool:
    """Verify a plaintext password against a stored hash digest."""
    try:
        salt, digest = stored.split("$", 1)
        dk = hashlib.pbkdf2_hmac(
            "sha256", password.encode(), salt.encode(), 100_000
        )
        return hmac.compare_digest(dk.hex(), digest)
    except ValueError:
        return False


def _secret() -> bytes:
    return current_app.config["SECRET_KEY"].encode()


def make_token(user_id: int) -> str:
    """Create a signed token valid for TOKEN_EXPIRY_HOURS."""
    hours = current_app.config.get("TOKEN_EXPIRY_HOURS", 24)
    expiry = int(time.time()) + hours * 3600
    payload = f"{user_id}.{expiry}"
    sig = hmac.new(_secret(), payload.encode(), hashlib.sha256).hexdigest()
    return f"{payload}.{sig}"


def verify_token(token: str):
    """
    Verify a token and return the matching User, or None if invalid/expired.
    """
    try:
        user_id_s, expiry_s, sig_s = token.split(".")
        payload = f"{user_id_s}.{expiry_s}"
        expected = hmac.new(_secret(), payload.encode(), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(expected, sig_s):
            return None
        if int(expiry_s) < time.time():
            return None
        return User.query.get(int(user_id_s))
    except (ValueError, AttributeError):
        return None


def serializable_user(user: User) -> dict:
    """Return a safe JSON-serializable representation of a user."""
    return {
        "id": user.id,
        "email": user.email,
        "username": user.username,
    }
