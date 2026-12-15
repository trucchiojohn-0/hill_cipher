import unittest
from app.models.cypher import HillCipherModel


class TestHillCipher(unittest.TestCase):
    VALID_KEY_2X2 = [[3, 3], [2, 5]]
    VALID_KEY_3X3 = [
        [6, 24, 1],
        [13, 16, 10],
        [20, 17, 15],
    ]

    INVALID_KEYS = {
        "zero_determinant": [[2, 4], [3, 6]],
        "non_coprime_determinant": [[2, 1], [2, 2]],
    }

    def test_encrypt_with_known_2x2_vector_returns_expected_ciphertext(self):
        result = HillCipherModel.encrypt("DADOS", self.VALID_KEY_2X2)

        self.assertEqual(result["sanitized_plaintext"], "DADOS")
        self.assertEqual(result["ciphertext"], "JGZYTV")
        self.assertEqual(result["determinant"], 9)

    def test_encrypt_and_decrypt_roundtrip_preserves_plaintext(self):
        test_cases = [
            ("2x2_key", "SEGURANCA", self.VALID_KEY_2X2),
            ("3x3_key", "CRIPTOGRAFIA", self.VALID_KEY_3X3),
        ]

        for label, plaintext, key in test_cases:
            with self.subTest(case=label):
                encrypted = HillCipherModel.encrypt(plaintext, key)
                decrypted = HillCipherModel.decrypt(encrypted["ciphertext"], key)
                self.assertEqual(decrypted["plaintext"], plaintext)

    def test_encrypt_sanitizes_portuguese_accents_and_punctuation(self):
        raw_text = "Iniciação Científica!"
        expected_clean = "INICIACAOCIENTIFICA"

        encrypted = HillCipherModel.encrypt(raw_text, self.VALID_KEY_2X2)
        decrypted = HillCipherModel.decrypt(encrypted["ciphertext"], self.VALID_KEY_2X2)

        self.assertEqual(encrypted["sanitized_plaintext"], expected_clean)
        self.assertEqual(decrypted["plaintext"], expected_clean)

    def test_invalid_keys_fail_validation_and_raise_value_error(self):
        for reason, invalid_key in self.INVALID_KEYS.items():
            with self.subTest(reason=reason):
                is_valid, _ = HillCipherModel.validate_key(invalid_key)
                self.assertFalse(is_valid)

                with self.assertRaises(ValueError):
                    HillCipherModel.encrypt("TESTE", invalid_key)

    def test_known_plaintext_attack_recovers_2x2_key(self):
        result = HillCipherModel.known_plaintext_attack(
            plaintext="DADOS",
            ciphertext="JGZYTV",
            n=2,
        )

        self.assertEqual(result["recovered_key"], self.VALID_KEY_2X2)
        self.assertEqual(result["used_plaintext_segment"], "DOS")


if __name__ == "__main__":
    unittest.main(verbosity=2)