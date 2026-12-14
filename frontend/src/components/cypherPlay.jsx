"use client";

import { useState } from "react";
import { cypherApi } from "../services/cypherApi";
import MatrixEditor from "./matrixEditor";

export default function CipherPlayground({ onSendToAttackLab }) {
  const [matrix, setMatrix] = useState([
    [3, 3],
    [2, 5],
  ]);
  const [mode, setMode] = useState("encrypt");
  const [inputText, setInputText] = useState("DADOS");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data =
        mode === "encrypt"
          ? await cypherApi.encrypt(inputText, matrix)
          : await cypherApi.decrypt(inputText, matrix);
      setResult(data);
    } catch (err) {
      setResult(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

      <div className="lg:col-span-5 space-y-5">
        <MatrixEditor matrix={matrix} setMatrix={setMatrix} />

        <form
          onSubmit={handleSubmit}
          className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4"
        >
          <div className="flex rounded-lg bg-slate-950 p-1 border border-slate-800">
            <button
              type="button"
              onClick={() => {
                setMode("encrypt");
                setResult(null);
                setError("");
              }}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition ${
                mode === "encrypt"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Cifrar (C = K·P)
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("decrypt");
                setResult(null);
                setError("");
              }}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition ${
                mode === "decrypt"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Decifrar (P = K⁻¹·C)
            </button>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              {mode === "encrypt"
                ? "Texto Claro (acentos serão normalizados para A–Z)"
                : "Texto Cifrado (apenas letras A–Z)"}
            </label>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={mode === "encrypt" ? "Ex: DADOS" : "Ex: JGZYTV"}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono uppercase focus:outline-none focus:border-indigo-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium rounded-lg transition cursor-pointer"
          >
            {loading
              ? "Processando no Flask..."
              : mode === "encrypt"
              ? "Executar Cifragem"
              : "Executar Decifragem"}
          </button>

          {error && (
            <div className="p-3 rounded-lg bg-rose-950/50 border border-rose-800 text-rose-300 text-xs">
              {error}
            </div>
          )}
        </form>
      </div>

      <div className="lg:col-span-7">
        {!result ? (
          <div className="h-full min-h-72 flex flex-col items-center justify-center bg-slate-900/50 border border-dashed border-slate-800 rounded-xl p-8 text-center">
            <p className="text-slate-300 font-medium">
              Pronto para simular a transformação linear
            </p>
            <p className="text-xs text-slate-500 mt-1 max-w-md">
              Configure a matriz-chave à esquerda, digite um texto e clique em
              executar para visualizar cada vetor convertido em ℤ₂₆.
            </p>
          </div>
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-5">

            <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-950 p-4 rounded-lg border border-slate-800">
              <div>
                <span className="text-xs uppercase tracking-wider text-slate-400">
                  {mode === "encrypt" ? "Texto Cifrado Gerado" : "Texto Decifrado"}
                </span>
                <p className="text-2xl font-mono font-bold text-emerald-400 tracking-widest mt-0.5">
                  {mode === "encrypt" ? result.ciphertext : result.plaintext}
                </p>
                {mode === "encrypt" && (
                  <p className="text-xs text-slate-500 mt-1">
                    Texto normalizado com padding:{" "}
                    <span className="font-mono text-slate-300">
                      {result.sanitized_plaintext}
                    </span>
                  </p>
                )}
              </div>

              {mode === "encrypt" && (
                <button
                  type="button"
                  onClick={() =>
                    onSendToAttackLab(
                      result.sanitized_plaintext,
                      result.ciphertext,
                      matrix.length
                    )
                  }
                  className="text-xs px-3 py-2 rounded-lg bg-amber-500/10 text-amber-300 border border-amber-500/30 hover:bg-amber-500/20 transition cursor-pointer"
                >
                  Simular Interceptação no Lab KPA →
                </button>
              )}
            </div>

            {mode === "decrypt" && result.inverse_key_matrix && (
              <div className="bg-slate-950/70 p-3.5 rounded-lg border border-slate-800 text-xs">
                <p className="text-slate-400 mb-2 font-medium">
                  Matriz Inversa Modular Calculada — K⁻¹ (mod 26):
                </p>
                <div className="font-mono text-indigo-300 space-y-1">
                  {result.inverse_key_matrix.map((row, idx) => (
                    <div key={idx}>[ {row.join("   ")} ]</div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h4 className="text-sm font-semibold text-slate-200 mb-3">
                Decomposição Algébrica por Blocos (mod 26)
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {result.steps.map((step) => (
                  <div
                    key={step.block_index}
                    className="bg-slate-950 border border-slate-800 rounded-lg p-3.5 font-mono text-xs"
                  >
                    <div className="flex justify-between text-slate-400 mb-2">
                      <span>Bloco #{step.block_index}</span>
                      <span>
                        "{step.input_chars}" → "{step.output_chars}"
                      </span>
                    </div>
                    <div className="flex items-center justify-around bg-slate-900/80 py-2.5 px-2 rounded border border-slate-800/80">
                      <div className="text-center">
                        <div className="text-slate-500 text-[10px] mb-1">
                          Entrada
                        </div>
                        <div className="text-indigo-300">
                          [{step.input_vector.join(", ")}]ᵀ
                        </div>
                      </div>
                      <span className="text-slate-500">× K mod 26 →</span>
                      <div className="text-center">
                        <div className="text-slate-500 text-[10px] mb-1">
                          Saída
                        </div>
                        <div className="text-emerald-400 font-bold">
                          [{step.output_vector.join(", ")}]ᵀ
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}