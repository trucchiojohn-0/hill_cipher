import unicodedata
from itertools import combinations
from math import gcd
import numpy as np


class HillCipherModel:
    @staticmethod
    def sanitize_text(text: str) -> str:
        normalized = unicodedata.normalize("NFD", text)
        without_accents = "".join(
            c for c in normalized if unicodedata.category(c) != "Mn"
        )
        return "".join(c for c in without_accents.upper() if "A" <= c <= "Z")

    @staticmethod
    def mod_inverse(a: int, m: int = 26) -> int:
        a = a % m
        for x in range(1, m):
            if (a * x) % m == 1:
                return x
        raise ValueError(f"O valor {a} não possui inverso modular em Z_{m}.")

    @classmethod
    def validate_key(cls, key_matrix: list[list[int]]) -> tuple[bool, int]:
        K = np.array(key_matrix, dtype=int)
        if K.ndim != 2 or K.shape[0] != K.shape[1]:
            raise ValueError("A matriz-chave deve ser quadrada (ex: 2x2 ou 3x3).")
        det_mod = int(round(np.linalg.det(K))) % 26
        return (gcd(det_mod, 26) == 1, det_mod)

    @classmethod
    def _cofactor_adjugate(cls, matrix: np.ndarray, m: int = 26) -> np.ndarray:
        n = matrix.shape[0]
        if n == 2:
            return np.array(
                [
                    [matrix[1, 1], -matrix[0, 1]],
                    [-matrix[1, 0], matrix[0, 0]],
                ],
                dtype=int,
            ) % m
        cofactors = np.zeros((n, n), dtype=int)
        for r in range(n):
            for c in range(n):
                minor = np.delete(np.delete(matrix, r, axis=0), c, axis=1)
                det_minor = int(round(np.linalg.det(minor)))
                cofactors[r, c] = ((-1) ** (r + c)) * det_minor
        return cofactors.T % m

    @classmethod
    def matrix_mod_inverse(cls, matrix: np.ndarray, m: int = 26) -> np.ndarray:
        det_mod = int(round(np.linalg.det(matrix))) % m
        if gcd(det_mod, m) != 1:
            raise ValueError(f"Matriz não invertível: det={det_mod} não é coprimo com {m}.")
        det_inv = cls.mod_inverse(det_mod, m)
        adj = cls._cofactor_adjugate(matrix, m)
        return (det_inv * adj) % m

    @classmethod
    def _process_blocks(cls, text: str, matrix: np.ndarray) -> tuple[str, list[dict]]:
        n = matrix.shape[0]
        nums = [ord(c) - ord("A") for c in text]
        steps = []
        result_nums = []

        for i in range(0, len(nums), n):
            block = np.array(nums[i:i + n], dtype=int).reshape(n, 1)
            out_block = (np.dot(matrix, block) % 26).flatten().tolist()
            result_nums.extend(out_block)
            steps.append({
                "block_index": (i // n) + 1,
                "input_chars": text[i:i + n],
                "input_vector": block.flatten().tolist(),
                "output_vector": out_block,
                "output_chars": "".join(chr(x + ord("A")) for x in out_block),
            })

        return "".join(chr(x + ord("A")) for x in result_nums), steps

    @classmethod
    def encrypt(cls, plaintext: str, key_matrix: list[list[int]], pad_char: str = "X") -> dict:
        valid, det = cls.validate_key(key_matrix)
        if not valid:
            raise ValueError(f"Chave inválida: det(K)={det} não é coprimo com 26.")

        K = np.array(key_matrix, dtype=int) % 26
        n = K.shape[0]
        clean_text = cls.sanitize_text(plaintext)
        if not clean_text:
            raise ValueError("O texto de entrada deve conter ao menos uma letra válida.")

        pad = cls.sanitize_text(pad_char)[:1] or "X"
        while len(clean_text) % n != 0:
            clean_text += pad

        ciphertext, steps = cls._process_blocks(clean_text, K)
        return {
            "sanitized_plaintext": clean_text,
            "ciphertext": ciphertext,
            "determinant": det,
            "key_matrix": K.tolist(),
            "steps": steps,
        }

    @classmethod
    def decrypt(cls, ciphertext: str, key_matrix: list[list[int]]) -> dict:
        valid, det = cls.validate_key(key_matrix)
        if not valid:
            raise ValueError(f"Chave inválida: det(K)={det} não é coprimo com 26.")

        K = np.array(key_matrix, dtype=int) % 26
        K_inv = cls.matrix_mod_inverse(K, 26)
        n = K.shape[0]

        clean_cipher = cls.sanitize_text(ciphertext)
        if not clean_cipher or len(clean_cipher) % n != 0:
            raise ValueError(f"O tamanho do texto cifrado deve ser múltiplo de {n}.")

        plaintext, steps = cls._process_blocks(clean_cipher, K_inv)
        return {
            "plaintext": plaintext,
            "determinant": det,
            "inverse_key_matrix": K_inv.tolist(),
            "steps": steps,
        }

    @classmethod
    def known_plaintext_attack(cls, plaintext_sample: str, ciphertext_sample: str, n: int = 2) -> dict:
        p_clean = cls.sanitize_text(plaintext_sample)
        c_clean = cls.sanitize_text(ciphertext_sample)

        if len(p_clean) != len(c_clean):
            raise ValueError("O texto claro e o texto cifrado devem ter o mesmo tamanho.")

        if len(p_clean) < n * n:
            raise ValueError(f"São necessários ao menos {n * n} caracteres conhecidos para uma chave {n}x{n}.")

        limit = len(p_clean) - (len(p_clean) % n)
        p_nums = [ord(c) - ord("A") for c in p_clean[:limit]]
        c_nums = [ord(c) - ord("A") for c in c_clean[:limit]]

        p_blocks = [p_nums[i:i + n] for i in range(0, limit, n)]
        c_blocks = [c_nums[i:i + n] for i in range(0, limit, n)]

        if len(p_blocks) < n:
            raise ValueError(f"São necessários ao menos {n} blocos completos de {n} letras.")

        for idxs in combinations(range(len(p_blocks)), n):
            P = np.array([p_blocks[i] for i in idxs], dtype=int).T
            C = np.array([c_blocks[i] for i in idxs], dtype=int).T
            det_mod = int(round(np.linalg.det(P))) % 26

            if gcd(det_mod, 26) == 1:
                P_inv = cls.matrix_mod_inverse(P, 26)
                recovered_K = np.dot(C, P_inv) % 26
                used_chars = "".join(p_clean[i * n:(i + 1) * n] for i in idxs)
                return {
                    "recovered_key": recovered_K.tolist(),
                    "used_plaintext_segment": used_chars,
                    "p_matrix": P.tolist(),
                    "c_matrix": C.tolist(),
                    "p_inverse_matrix": P_inv.tolist(),
                }

        raise ValueError(
            "Nenhuma combinação de blocos na amostra forma uma matriz invertível em Z_26. Tente enviar uma amostra maior (ex.: 12 letras)."
        )