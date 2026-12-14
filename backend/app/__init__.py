from flask import Flask, jsonify
from flask_cors import CORS
from app.controllers.cypher_controller import cypher_bp

def create_app() -> Flask:
    app = Flask(__name__)

    CORS(app, resources={r"/api/*": {"origins": "*"}})

    app.register_blueprint(cypher_bp)

    @app.errorhandler(404)
    def not_found(_error):
        return jsonify({"error": "Endpoint não encontrado."}), 404

    @app.errorhandler(405)
    def method_not_allowed(_error):
        return jsonify({"error": "Método HTTP não permitido para esta rota."}), 405

    return app