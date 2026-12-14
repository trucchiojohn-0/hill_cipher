from flask import Blueprint, request, jsonify
from app.models.cypher import HillCipherModel

cypher_bp = Blueprint("cypher", __name__, url_prefix="/api/v1/cipher")


def _parse_key_matrix(data: dict) -> list[list[int]]:
    """Valida e converte a matriz-chave recebida no payload JSON."""
    if not data or "key_matrix" not in data:
        raise ValueError("O campo 'key_matrix' é obrigatório.")

    matrix = data["key_matrix"]
    if not isinstance(matrix, list) or not all(isinstance(row, list) for row in matrix):
        raise ValueError("'key_matrix' deve ser uma lista bidimensional de inteiros.")

    try:
        return [[int(val) for val in row] for row in matrix]
    except (TypeError, ValueError):
        raise ValueError("Todos os elementos de 'key_matrix' devem ser números inteiros.")


@cypher_bp.route("/health", methods=["GET"])
def health_check():
    """Verifica se o microsserviço Python/Flask está ativo."""
    return jsonify({
        "status": "online",
        "service": "Hill Cipher Mathematical Engine (Flask)",
        "version": "1.0.0"
    }), 200


@cypher_bp.route("/validate-key", methods=["POST"])
def validate_key():
    """Valida se a matriz-chave é invertível em Z_26 antes de cifrar."""
    try:
        data = request.get_json(silent=True) or {}
        key_matrix = _parse_key_matrix(data)
        is_valid, det = HillCipherModel.validate_key(key_matrix)

        return jsonify({
            "valid": is_valid,
            "determinant_mod26": det,
            "message": (
                "Chave válida: determinante é coprimo com 26."
                if is_valid
                else f"Chave inválida: det(K) ≡ {det} (mod 26) não possui inverso modular."
            )
        }), 200

    except ValueError as err:
        return jsonify({"error": str(err)}), 400
    except Exception as err:
        return jsonify({"error": f"Erro interno ao validar chave: {str(err)}"}), 500


@cypher_bp.route("/encrypt", methods=["POST"])
def encrypt():
    """Cifra um texto claro e retorna o passo a passo matricial."""
    try:
        data = request.get_json(silent=True) or {}
        plaintext = data.get("plaintext", "")
        if not isinstance(plaintext, str) or not plaintext.strip():
            return jsonify({"error": "O campo 'plaintext' deve ser uma string não vazia."}), 400

        key_matrix = _parse_key_matrix(data)
        pad_char = str(data.get("pad_char", "X")).upper()[:1] or "X"

        result = HillCipherModel.encrypt(plaintext, key_matrix, pad_char=pad_char)
        return jsonify(result), 200

    except ValueError as err:
        return jsonify({"error": str(err)}), 400
    except Exception as err:
        return jsonify({"error": f"Erro interno na cifragem: {str(err)}"}), 500


@cypher_bp.route("/decrypt", methods=["POST"])
def decrypt():
    """Decifra um texto cifrado calculando K^(-1) mod 26."""
    try:
        data = request.get_json(silent=True) or {}
        ciphertext = data.get("ciphertext", "")
        if not isinstance(ciphertext, str) or not ciphertext.strip():
            return jsonify({"error": "O campo 'ciphertext' deve ser uma string não vazia."}), 400

        key_matrix = _parse_key_matrix(data)
        result = HillCipherModel.decrypt(ciphertext, key_matrix)
        return jsonify(result), 200

    except ValueError as err:
        return jsonify({"error": str(err)}), 400
    except Exception as err:
        return jsonify({"error": f"Erro interno na decifragem: {str(err)}"}), 500


@cypher_bp.route("/attack/kpa", methods=["POST"])
def known_plaintext_attack():
    """Executa o ataque de texto claro conhecido (KPA) para demonstrar vulnerabilidade."""
    try:
        data = request.get_json(silent=True) or {}
        plaintext_sample = data.get("plaintext_sample", "")
        ciphertext_sample = data.get("ciphertext_sample", "")
        n = int(data.get("matrix_size", 2))

        if not plaintext_sample or not ciphertext_sample:
            return jsonify({
                "error": "Os campos 'plaintext_sample' e 'ciphertext_sample' são obrigatórios."
            }), 400

        if n not in (2, 3):
            return jsonify({"error": "O tamanho da matriz ('matrix_size') deve ser 2 ou 3."}), 400

        result = HillCipherModel.known_plaintext_attack(
            plaintext_sample, ciphertext_sample, n=n
        )
        return jsonify({
            "attack_type": "Known-Plaintext Attack (KPA)",
            "matrix_size": n,
            **result
        }), 200

    except ValueError as err:
        return jsonify({"error": str(err)}), 400
    except Exception as err:
        return jsonify({"error": f"Erro interno no ataque KPA: {str(err)}"}), 500