import unicodedata
import numpy as np
from math import gcd


class HillCipherModel:
    @staticmethod
    def sanitize_text(text: str) -> str:
        """Remove acentos e mantém apenas letras de A-Z em maiúsculo."""
        normalized = unicodedata.normalize("NFD", text)
        without_accents = "".join(
            c for c in normalized if unicodedata.category(c) != "Mn"
        )
        return "".join(c for c in without_accents.upper() if "A" <= c <= "Z")

    @staticmethod
    def mod_inverse(a: int, m: int = 26) -> int:
        """Calcula o inverso multiplicativo modular de 'a' em Z_m."""
        a = a % m
        for x in range(1, m):
            if (a * x) % m == 1:
                return x
        raise ValueError(f"O valor {a} não possui inverso modular em Z_{m}.")

    @classmethod
    def validate_key(cls, key_matrix: list[list[int]]) -> tuple[bool, int]:
        """Verifica se a matriz-chave é quadrada e invertível em Z_26."""
        K = np.array(key_matrix, dtype=int)
        if K.ndim != 2 or K.shape[0] != K.shape[1]:
            raise ValueError("A matriz-chave deve ser quadrada (ex: 2x2 ou 3x3).")

        det_mod = int(round(np.linalg.det(K))) % 26
        if gcd(det_mod, 26) != 1:
            return False, det_mod
        return True, det_mod

    @classmethod
    def matrix_mod_inverse(cls, matrix: np.ndarray, m: int = 26) -> np.ndarray:
        """Calcula a matriz inversa modular M^(-1) mod m."""
        det_raw = int(round(np.linalg.det(matrix)))
        det_mod = det_raw % m

        if gcd(det_mod, m) != 1:
            raise ValueError(f"Matriz não invertível: det={det_mod} não é coprimo com {m}.")

        det_inv = cls.mod_inverse(det_mod, m)

        if matrix.shape == (2, 2):
            adj = np.array([
                [matrix[1, 1], -matrix[0, 1]],
                [-matrix[1, 0], matrix[0, 0]]
            ], dtype=int) % m
        else:

            adj = np.round(det_raw * np.linalg.inv(matrix)).astype(int) % m

        return (det_inv * adj) % m

    @classmethod
    def encrypt(cls, plaintext: str, key_matrix: list[list[int]], pad_char: str = "X") -> dict:
        """Cifra o texto claro usando C = K * P (mod 26) e retorna os passos."""
        valid, det = cls.validate_key(key_matrix)
        if not valid:
            raise ValueError(f"Chave inválida: det(K)={det} não é coprimo com 26.")

        K = np.array(key_matrix, dtype=int) % 26
        n = K.shape[0]

        clean_text = cls.sanitize_text(plaintext)
        if not clean_text:
            raise ValueError("O texto de entrada deve conter ao menos uma letra válida.")

        while len(clean_text) % n != 0:
            clean_text += pad_char

        nums = [ord(c) - ord("A") for c in clean_text]
        steps = []
        cipher_nums = []

        for i in range(0, len(nums), n):
            block = np.array(nums[i:i + n]).reshape(n, 1)
            res = np.dot(K, block) % 26
            cipher_block = res.flatten().tolist()
            cipher_nums.extend(cipher_block)

            steps.append({
                "block_index": (i // n) + 1,
                "input_chars": clean_text[i:i + n],
                "input_vector": block.flatten().tolist(),
                "output_vector": cipher_block,
                "output_chars": "".join(chr(x + ord("A")) for x in cipher_block),
            })

        ciphertext = "".join(chr(x + ord("A")) for x in cipher_nums)
        return {
            "sanitized_plaintext": clean_text,
            "ciphertext": ciphertext,
            "determinant": det,
            "key_matrix": K.tolist(),
            "steps": steps,
        }

    @classmethod
    def decrypt(cls, ciphertext: str, key_matrix: list[list[int]]) -> dict:
        """Decifra o texto cifrado usando P = K^(-1) * C (mod 26)."""
        valid, det = cls.validate_key(key_matrix)
        if not valid:
            raise ValueError(f"Chave inválida: det(K)={det} não é coprimo com 26.")

        K = np.array(key_matrix, dtype=int) % 26
        K_inv = cls.matrix_mod_inverse(K, 26)
        n = K.shape[0]

        clean_cipher = cls.sanitize_text(ciphertext)
        if len(clean_cipher) % n != 0:
            raise ValueError(f"O tamanho do texto cifrado deve ser múltiplo de {n}.")

        nums = [ord(c) - ord("A") for c in clean_cipher]
        steps = []
        plain_nums = []

        for i in range(0, len(nums), n):
            block = np.array(nums[i:i + n]).reshape(n, 1)
            res = np.dot(K_inv, block) % 26
            plain_block = res.flatten().tolist()
            plain_nums.extend(plain_block)

            steps.append({
                "block_index": (i // n) + 1,
                "input_chars": clean_cipher[i:i + n],
                "input_vector": block.flatten().tolist(),
                "output_vector": plain_block,
                "output_chars": "".join(chr(x + ord("A")) for x in plain_block),
            })

        plaintext = "".join(chr(x + ord("A")) for x in plain_nums)
        return {
            "plaintext": plaintext,
            "determinant": det,
            "inverse_key_matrix": K_inv.tolist(),
            "steps": steps,
        }

    @classmethod
    def known_plaintext_attack(cls, plaintext_sample: str, ciphertext_sample: str, n: int = 2) -> dict:
        """
        Simula um Ataque de Texto Claro Conhecido (KPA) recuperando K = C * P^(-1) mod 26.
        Utiliza janela deslizante para encontrar n blocos linearmente independentes mod 26.
        """
        p_clean = cls.sanitize_text(plaintext_sample)
        c_clean = cls.sanitize_text(ciphertext_sample)

        if len(p_clean) < n * n or len(c_clean) < n * n:
            raise ValueError(f"São necessários pelo menos {n * n} caracteres conhecidos para uma chave {n}x{n}.")

        p_nums = [ord(c) - ord("A") for c in p_clean]
        c_nums = [ord(c) - ord("A") for c in c_clean]

        p_blocks = [p_nums[i:i + n] for i in range(0, len(p_nums) - n + 1, n)]
        c_blocks = [c_nums[i:i + n] for i in range(0, len(c_nums) - n + 1, n)]

        for start in range(len(p_blocks) - n + 1):
            P = np.array(p_blocks[start:start + n], dtype=int).T
            C = np.array(c_blocks[start:start + n], dtype=int).T

            det_mod = int(round(np.linalg.det(P))) % 26
            if gcd(det_mod, 26) == 1:
                P_inv = cls.matrix_mod_inverse(P, 26)
                recovered_K = np.dot(C, P_inv) % 26

                used_chars = "".join(p_clean[start * n:(start + n) * n])
                return {
                    "recovered_key": recovered_K.tolist(),
                    "used_plaintext_segment": used_chars,
                    "p_matrix": P.tolist(),
                    "c_matrix": C.tolist(),
                    "p_inverse_matrix": P_inv.tolist(),
                }

        raise ValueError("Nenhum conjunto de blocos consecutivos na amostra é invertível em Z_26.")