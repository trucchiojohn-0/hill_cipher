const API_BASE_URL = "http://127.0.0.1:5000/api/v1/cipher";

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Erro na comunicação com a API Flask.");
  }
  return data;
}

export const cypherApi = {
  checkHealth: () => request("/health"),

  validateKey: (keyMatrix) =>
    request("/validate-key", {
      method: "POST",
      body: JSON.stringify({ key_matrix: keyMatrix }),
    }),

  encrypt: (plaintext, keyMatrix) =>
    request("/encrypt", {
      method: "POST",
      body: JSON.stringify({ plaintext, key_matrix: keyMatrix }),
    }),

  decrypt: (ciphertext, keyMatrix) =>
    request("/decrypt", {
      method: "POST",
      body: JSON.stringify({ ciphertext, key_matrix: keyMatrix }),
    }),

  runKpaAttack: (plaintextSample, ciphertextSample, matrixSize) =>
    request("/attack/kpa", {
      method: "POST",
      body: JSON.stringify({
        plaintext_sample: plaintextSample,
        ciphertext_sample: ciphertextSample,
        matrix_size: matrixSize,
      }),
    }),
};