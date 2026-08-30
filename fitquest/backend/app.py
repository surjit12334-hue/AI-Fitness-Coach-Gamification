"""
Bharat Fitness backend application factory.

Run with:  python app.py
(or)       FLASK_APP=app.py flask run --port 5000
"""

import os

from flask import Flask, jsonify
from flask_cors import CORS

from config import Config
from models import db
from routes import ALL_BLUEPRINTS
from database.seed import seed_all, demo_account_hint


def create_app(config_object: type = Config) -> Flask:
    """Create and configure the Flask application instance."""
    app = Flask(__name__)
    app.config.from_object(config_object)

    # Ensure the SQLite directory exists.
    db_path = app.config["DATABASE_URL"]
    if db_path.startswith("sqlite:///"):
        local = db_path.replace("sqlite:///", "")
        if local and local != ":memory:":
            os.makedirs(os.path.dirname(os.path.abspath(local)) or ".", exist_ok=True)

    db.init_app(app)
    CORS(app, resources={r"/*": {"origins": app.config["CORS_ORIGINS"]}})

    # Register all API blueprints.
    for bp in ALL_BLUEPRINTS:
        app.register_blueprint(bp)

    # Simple root health check.
    @app.route("/", methods=["GET"])
    def index():
        return jsonify(
            {
                "service": "Bharat Fitness API",
                "status": "ok",
                "demo": demo_account_hint(),
            }
        )

    # Create tables and seed demo data on first run.
    with app.app_context():
        db.create_all()
        seed_all()

    return app


# Global app instance for `flask run` style usage.
app = create_app()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    print("=" * 50)
    print("Bharat Fitness API running at http://localhost:%d" % port)
    print(demo_account_hint())
    print("=" * 50)
    app.run(host="0.0.0.0", port=port, debug=True)
