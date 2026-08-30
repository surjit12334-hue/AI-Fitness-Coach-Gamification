"""
Authentication routes: register, login, logout, current user.
"""

from flask import Blueprint, request

from models import db, User, UserXP
from services.auth import hash_password, verify_password, make_token, serializable_user
from .common import ok, error

bp = Blueprint("auth", __name__, url_prefix="/api")


@bp.route("/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    username = (data.get("username") or "").strip()
    password = data.get("password") or ""

    if not email or not username or not password:
        return error("Email, username and password are required.")
    if User.query.filter_by(email=email).first():
        return error("An account with that email already exists.", 409)
    if User.query.filter_by(username=username).first():
        return error("That username is already taken.", 409)
    if len(password) < 6:
        return error("Password must be at least 6 characters.")

    user = User(email=email, username=username, password_hash=hash_password(password))
    db.session.add(user)
    db.session.flush()
    # Initialise the XP ledger.
    db.session.add(UserXP(user_id=user.id, total_xp=0))
    db.session.commit()

    return ok(
        {
            "user": serializable_user(user),
            "token": make_token(user.id),
        },
        status=201,
    )


@bp.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}
    identifier = (data.get("username") or data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    user = User.query.filter(
        (User.email == identifier) | (User.username == identifier)
    ).first()
    if user is None or not verify_password(password, user.password_hash):
        return error("Invalid credentials.", 401)

    return ok(
        {
            "user": serializable_user(user),
            "token": make_token(user.id),
        }
    )


@bp.route("/user", methods=["GET"])
def get_user():
    from services.auth import verify_token

    auth = request.headers.get("Authorization", "")
    token = auth.replace("Bearer ", "") if auth.startswith("Bearer ") else auth
    user = verify_token(token) if token else None
    if user is None:
        return error("Authentication required.", 401)
    return ok({"user": serializable_user(user)})
