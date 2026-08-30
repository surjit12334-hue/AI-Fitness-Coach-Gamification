"""
Shared route helpers: auth decorator and JSON response utilities.
"""

from functools import wraps

from flask import request, jsonify, g

from services.auth import verify_token


def login_required(f):
    """Decorator that requires a valid Bearer token and loads the user."""

    @wraps(f)
    def wrapper(*args, **kwargs):
        auth = request.headers.get("Authorization", "")
        token = auth.replace("Bearer ", "") if auth.startswith("Bearer ") else auth
        user = verify_token(token) if token else None
        if user is None:
            return error("Authentication required. Please log in.", 401)
        g.user = user
        return f(*args, **kwargs)

    return wrapper


def current_user():
    """Return the User set by the login_required decorator."""
    return g.get("user")


def ok(data=None, status=200):
    """Standard success response."""
    return jsonify({"success": True, "data": data}), status


def error(message, status=400):
    """Standard error response."""
    return jsonify({"success": False, "error": message}), status
