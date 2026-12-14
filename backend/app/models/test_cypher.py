import unittest
from app.models.cypher import HillCipherModel


class TestHillCipher(unittest.TestCase):

    def setUp(self):

        self.valid_key_2x2 = [[3, 3], [2, 5]]

        self.valid_key_3x3 = [
            [6, 24, 1],
            [13, 16, 10],
            [20, 17, 15],
        ]

        self.invalid_key_zero = [[2, 4], [3, 6]]  
        self.invalid_key_even = [[2, 1], [2, 2]]   

    def test_encryption_known_vector(self):
        """Valida se 'DADOS' com K=[[3,3],[2,5]] gera exatamente 'JGZYTV'."""
        result = HillCipherModel.encrypt("DADOS", self.valid_key_2x2)
        self.assertEqual(result["sanitized_plaintext"], "DADOSX")
        self.assertEqual(result["ciphertext"], "JGZYTV")
        self.assertEqual(result["determinant"], 9)

    def test_decryption_roundtrip(self):
        """Verifica se decifrar o texto cifrado retorna o texto original (com padding)."""
        encrypted = HillCipherModel.encrypt("SEGURANCA", self.valid_key_2x2)
        decrypted = HillCipherModel.decrypt(encrypted["ciphertext"], self.valid_key_2x2)
        self.assertEqual(decrypted["plaintext"], "SEGURANCAX")

    def test_portuguese_accent_sanitization(self):
        """Garante que acentos e cedilha são normalizados antes da cifragem."""
        encrypted = HillCipherModel.encrypt("Iniciação Científica!", self.valid_key_2x2)
        self.assertEqual(encrypted["sanitized_plaintext"], "INICIACAOCIENTIFICAX")
        decrypted = HillCipherModel.decrypt(encrypted["ciphertext"], self.valid_key_2x2)
        self.assertEqual(decrypted["plaintext"], "INICIACAOCIENTIFICAX")

    def test_encryption_decryption_3x3(self):
        """Valida cifragem e decifragem com matriz-chave 3x3."""
        encrypted = HillCipherModel.encrypt("CRIPTOGRAFIA", self.valid_key_3x3)
        decrypted = HillCipherModel.decrypt(encrypted["ciphertext"], self.valid_key_3x3)
        self.assertEqual(decrypted["plaintext"], "CRIPTOGRAFIA")

    def test_invalid_key_raises_error(self):
        """Garante que matrizes singulares ou com det par lançam ValueError."""
        valid_zero, _ = HillCipherModel.validate_key(self.invalid_key_zero)
        self.assertFalse(valid_zero)

        with self.assertRaises(ValueError):
            HillCipherModel.encrypt("TESTE", self.invalid_key_zero)

        with self.assertRaises(ValueError):
            HillCipherModel.encrypt("TESTE", self.invalid_key_even)

    def test_known_plaintext_attack(self):
        """Simula o ataque KPA com janela deslizante e valida a chave recuperada."""
        plaintext = "DADOSX"
        ciphertext = "JGZYTV"
        result = HillCipherModel.known_plaintext_attack(plaintext, ciphertext, n=2)
        self.assertEqual(result["recovered_key"], self.valid_key_2x2)
        self.assertEqual(result["used_plaintext_segment"], "DOSX")


if __name__ == "__main__":
    unittest.main(verbosity=2)