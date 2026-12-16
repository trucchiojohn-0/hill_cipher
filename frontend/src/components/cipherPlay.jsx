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
  const [inputText, setInputText] = useState("DADO");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    setCopied(false);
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

  const handleCopy = (text) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const outputText =
    result && (mode === "encrypt" ? result.ciphertext : result.plaintext);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-white">
      <div className="lg:col-span-5 space-y-5">
        <MatrixEditor matrix={matrix} setMatrix={setMatrix} />

        <form
          onSubmit={handleSubmit}
          className="animate-card-enter relative overflow-hidden bg-gradient-to-b from-[#213852] to-[#1F2833] border border-[#1B4E85]/80 rounded-2xl p-5 shadow-xl space-y-5"
        >
          <div className="flex rounded-xl bg-[#1a1a1a]/80 p-1 border border-[#292E33]">
            <button
              type="button"
              onClick={() => {
                setMode("encrypt");
                setResult(null);
                setError("");
              }}
              className={`flex-1 py-2 text-xs sm:text-sm font-bold tracking-wide rounded-lg transition-all duration-200 cursor-pointer ${mode === "encrypt"
                ? "bg-[#0074FF] text-white shadow-md shadow-[#0074FF]/30"
                : "text-slate-300 hover:text-white hover:bg-[#292E33]"
                }`}
            >
              CIFRAR
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("decrypt");
                setResult(null);
                setError("");
              }}
              className={`flex-1 py-2 text-xs sm:text-sm font-bold tracking-wide rounded-lg transition-all duration-200 cursor-pointer ${mode === "decrypt"
                ? "bg-[#0074FF] text-white shadow-md shadow-[#0074FF]/30"
                : "text-slate-300 hover:text-white hover:bg-[#292E33]"
                }`}
            >
              DECIFRAR
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5EC5FF] mb-1.5">
              {mode === "encrypt"
                ? "Texto Claro (acentos serão normalizados para A–Z)"
                : "Texto Cifrado (apenas letras A–Z)"}
            </label>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={mode === "encrypt" ? "Ex: DADO" : "Ex: JGZYTV"}
              className="w-full px-4 py-3 bg-[#1a1a1a]/80 border border-[#1B4E85] rounded-xl text-white placeholder-slate-500 font-mono text-base uppercase tracking-wider transition-all duration-200 focus:outline-none focus:border-[#00B1FF] focus:ring-2 focus:ring-[#0074FF]/40 hover:border-[#2990CC]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-[#0058B7] to-[#0074FF] hover:from-[#0074FF] hover:to-[#0095FF] disabled:opacity-50 text-white text-xs sm:text-sm font-bold tracking-wider rounded-xl border border-[#00B1FF]/40 shadow-lg shadow-[#0074FF]/20 hover:shadow-[#00B1FF]/30 active:scale-[0.98] transition-all duration-200 cursor-pointer"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                PROCESSANDO...
              </>
            ) : mode === "encrypt" ? (
              "EXECUTAR CIFRAGEM"
            ) : (
              "EXECUTAR DECIFRAGEM"
            )}
          </button>

          {error && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-200 text-xs leading-relaxed">
              <svg
                className="w-4 h-4 text-rose-400 shrink-0 mt-0.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>{error}</span>
            </div>
          )}
        </form>
      </div>

      <div className="lg:col-span-7">
        {!result ? (
          <div className="animate-card-enter h-full min-h-80 flex flex-col items-center justify-center bg-gradient-to-b from-[#213852]/70 to-[#1F2833]/90 rounded-2xl p-8 text-center">
            <p className="text-sm font-bold tracking-wider text-white uppercase">
              SUA SIMULAÇÃO APARECERÁ AQUI
            </p>
            <p className="text-xs text-slate-300 mt-1.5 max-w-sm leading-relaxed">
              Configure a matriz-chave ao lado, digite uma palavra e clique em{" "}
              <strong className="text-[#5EC5FF]">
                {mode === "encrypt" ? "Executar Cifragem" : "Executar Decifragem"}
              </strong>{" "}
              para ver o resultado.
            </p>
          </div>
        ) : (
          <div className="animate-card-enter relative overflow-hidden bg-gradient-to-b from-[#213852] to-[#1F2833] border border-[#1B4E85]/80 rounded-2xl p-6 shadow-xl space-y-6">
            <div className="absolute -right-12 -top-12 w-48 h-48 bg-[#00B1FF]/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative flex flex-wrap items-center justify-between gap-4 bg-[#1a1a1a]/80 p-5 rounded-xl border border-[#0464B3]/60 shadow-inner">
              <div className="min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#00B1FF]">
                  {mode === "encrypt"
                    ? "Texto Cifrado Gerado"
                    : "Texto Decifrado"}
                </span>

                <div className="flex items-center gap-3 mt-1">
                  <p className="text-2xl sm:text-3xl font-mono font-bold text-[#5EC5FF] tracking-widest break-all">
                    {outputText}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleCopy(outputText)}
                    title="Copiar resultado"
                    className="p-1.5 rounded-lg bg-[#292E33] hover:bg-[#1B4E85] text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
                  >
                    {copied ? (
                      <svg
                        className="w-4 h-4 text-emerald-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    ) : (
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                        />
                      </svg>
                    )}
                  </button>
                </div>

                {mode === "encrypt" && (
                  <p className="text-xs text-slate-400 mt-1.5">
                    Texto normalizado:{" "}
                    <span className="font-mono text-slate-200 bg-[#292E33] px-1.5 py-0.5 rounded">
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
                  className="inline-flex items-center justify-center gap-2 text-xs font-bold tracking-wide text-white px-4 py-2.5 rounded-xl bg-[#0074FF]/20 hover:bg-[#0074FF] border border-[#00B1FF]/50 shadow-sm hover:shadow-lg hover:shadow-[#0074FF]/25 active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  Simular Interceptação
                </button>
              )}
            </div>

            {mode === "decrypt" && result.inverse_key_matrix && (
              <div className="bg-[#1a1a1a]/75 p-4 rounded-xl border border-[#1B4E85]/70">
                <p className="text-xs font-semibold text-[#5EC5FF] mb-3">
                  Matriz Inversa Modular Calculada
                </p>
                <div className="inline-flex items-center gap-3 px-4 py-2.5 bg-[#1F2833] rounded-lg border border-[#292E33]">
                  <div className="w-2 self-stretch border-l-2 border-t-2 border-b-2 border-[#00B1FF] rounded-l-sm" />
                  <div className="font-mono text-sm text-white space-y-1">
                    {result.inverse_key_matrix.map((row, idx) => (
                      <div key={idx} className="flex gap-4 justify-center">
                        {row.map((num, cIdx) => (
                          <span key={cIdx} className="w-6 text-center">
                            {num}
                          </span>
                        ))}
                      </div>
                    ))}
                  </div>
                  <div className="w-2 self-stretch border-r-2 border-t-2 border-b-2 border-[#00B1FF] rounded-r-sm" />
                </div>
              </div>
            )}

            <div>
              <div className="flex items-center gap-2.5 mb-3.5">
                <h4 className="text-sm font-bold text-white">
                  Decomposição Algébrica por Blocos (mod 26)
                </h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {result.steps.map((step, index) => (
                  <div
                    key={step.block_index}
                    style={{ animationDelay: `${index * 80}ms` }}
                    className="animate-card-enter bg-[#1a1a1a]/75 border border-[#1B4E85]/60 hover:border-[#00B1FF]/60 rounded-xl p-4 font-mono text-xs transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#2990CC]">
                        Bloco {step.block_index}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#213852] border border-[#0464B3]/50 text-white font-semibold">
                        "{step.input_chars}" → "{step.output_chars}"
                      </span>
                    </div>

                    <div className="flex items-center justify-around bg-[#1F2833] py-3 px-2 rounded-lg border border-[#292E33]">
                      <div className="text-center">
                        <div className="text-slate-400 text-[10px] mb-1 font-sans">
                          Entrada
                        </div>
                        <div className="text-[#5EC5FF] font-semibold">
                          [{step.input_vector.join(", ")}]ᵀ
                        </div>
                      </div>

                      <span className="text-slate-400 text-[11px]">
                        × {mode === "encrypt" ? "K" : "K⁻¹"} mod 26 →
                      </span>

                      <div className="text-center">
                        <div className="text-slate-400 text-[10px] mb-1 font-sans">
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