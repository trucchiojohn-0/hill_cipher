"use client";

import { useEffect, useState } from "react";
import { cypherApi } from "../services/cypherApi";

const cleanText = (text) =>
  (text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z]/g, "");

const EXAMPLES = {
  2: { plain: "DADOSX", cipher: "JGZYTV" },
  3: { plain: "BAACDABCF", cipher: "GNUGWNHRZ" },
};

export default function KpaAttackLab({ prefillData }) {
  const [matrixSize, setMatrixSize] = useState(2);
  const [plainSample, setPlainSample] = useState("");
  const [cipherSample, setCipherSample] = useState("");
  const [attackResult, setAttackResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);

  const plain = cleanText(plainSample);
  const cipher = cleanText(cipherSample);
  const minChars = matrixSize * matrixSize;
  const sameLength = plain.length === cipher.length;
  const isReady = plain.length >= minChars && cipher.length >= minChars && sameLength;

  useEffect(() => {
    if (prefillData) {
      setMatrixSize(prefillData.size);
      setPlainSample(cleanText(prefillData.plaintext));
      setCipherSample(cleanText(prefillData.ciphertext));
      setAttackResult(null);
      setError("");
    }
  }, [prefillData]);

  const handleSizeChange = (dim) => {
    setMatrixSize(dim);
    setAttackResult(null);
    setError("");
  };

  const handleUseExample = () => {
    const example = EXAMPLES[matrixSize];
    if (!example) return;
    setPlainSample(cleanText(example.plain));
    setCipherSample(cleanText(example.cipher));
    setAttackResult(null);
    setError("");
  };

  const handleAttack = async (e) => {
    e.preventDefault();
    if (!isReady) return;

    setError("");
    setCopiedKey(false);
    setLoading(true);
    try {
      const res = await cypherApi.runKpaAttack(plain, cipher, matrixSize);
      setAttackResult(res);
    } catch (err) {
      setAttackResult(null);
      setError(
        err?.message ||
          "Nenhuma combinação de blocos dessa amostra é invertível em Z_26. Tente enviar uma amostra maior."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopyKey = (keyMatrix) => {
    if (!keyMatrix) return;
    navigator.clipboard.writeText(
      keyMatrix.map((row) => `[${row.join(", ")}]`).join("\n")
    );
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 1800);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-white">
      <form
        onSubmit={handleAttack}
        className="animate-card-enter lg:col-span-5 relative overflow-hidden bg-gradient-to-b from-[#213852] to-[#1F2833] border border-[#1B4E85]/80 rounded-2xl p-6 shadow-xl space-y-5"
      >
        <div className="absolute -right-12 -top-12 w-44 h-44 bg-[#0074FF]/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#00B1FF] bg-[#0074FF]/15 border border-[#0095FF]/40 px-2.5 py-0.5 rounded-full mb-2">
              <span className="w-1.5 h-1.5 rounded-full" />
              Criptoanálise Linear
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight">
              Ataque de Texto Claro Conhecido (KPA)
            </h3>
          </div>
          <button
            type="button"
            onClick={handleUseExample}
            className="shrink-0 text-[11px] font-semibold text-[#5EC5FF] hover:text-white bg-[#1a1a1a]/80 hover:bg-[#0074FF]/30 border border-[#1B4E85] px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            Usar exemplo
          </button>
        </div>

        <p className="relative text-xs text-slate-300 leading-relaxed">
          Conhecendo apenas{" "}
          <strong className="text-[#5EC5FF]">{minChars} letras</strong> da
          mensagem original e seu trecho cifrado correspondente, o sistema
          resolve{" "}
          <code className="text-white font-mono bg-[#1a1a1a]/80 px-1.5 py-0.5 rounded border border-[#1B4E85]/60">
            K = C · P⁻¹ (mod 26)
          </code>{" "}
          para descobrir a senha secreta.
        </p>

        <div>
          <label className="block text-xs font-semibold text-[#5EC5FF] mb-1.5">
            Dimensão Estimada da Chave
          </label>
          <div className="grid grid-cols-2 gap-1.5 bg-[#1a1a1a]/80 p-1 rounded-xl border border-[#292E33]">
            {[
              { dim: 2, desc: "Mín. 4 letras" },
              { dim: 3, desc: "Mín. 9 letras" },
            ].map((item) => (
              <button
                key={item.dim}
                type="button"
                onClick={() => handleSizeChange(item.dim)}
                className={`py-2 px-2.5 rounded-lg text-left transition-all duration-200 cursor-pointer flex flex-col items-center justify-center ${
                  matrixSize === item.dim
                    ? "bg-[#0074FF] text-white shadow-md shadow-[#0074FF]/30"
                    : "text-slate-300 hover:text-white hover:bg-[#292E33]"
                }`}
              >
                <span className="text-xs font-bold">
                  {item.dim} × {item.dim}
                </span>
                <span
                  className={`text-[10px] ${
                    matrixSize === item.dim ? "text-blue-100" : "text-slate-400"
                  }`}
                >
                  {item.desc}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-[#5EC5FF]">
              Texto Claro Interceptado
            </label>
            <span className="text-[11px] font-mono text-slate-400">
              {plain.length} letras
            </span>
          </div>
          <input
            type="text"
            value={plainSample}
            onChange={(e) => setPlainSample(e.target.value)}
            placeholder={`Ex: ${EXAMPLES[matrixSize].plain}`}
            className="w-full px-4 py-2.5 bg-[#1a1a1a]/80 border border-[#1B4E85] rounded-xl text-white placeholder-slate-500 font-mono text-sm uppercase tracking-wider transition-all duration-200 focus:outline-none focus:border-[#00B1FF] focus:ring-2 focus:ring-[#0074FF]/40 hover:border-[#2990CC]"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-[#5EC5FF]">
              Texto Cifrado Correspondente
            </label>
            <span className="text-[11px] font-mono text-slate-400">
              {cipher.length} letras
            </span>
          </div>
          <input
            type="text"
            value={cipherSample}
            onChange={(e) => setCipherSample(e.target.value)}
            placeholder={`Ex: ${EXAMPLES[matrixSize].cipher}`}
            className="w-full px-4 py-2.5 bg-[#1a1a1a]/80 border border-[#1B4E85] rounded-xl text-white placeholder-slate-500 font-mono text-sm uppercase tracking-wider transition-all duration-200 focus:outline-none focus:border-[#00B1FF] focus:ring-2 focus:ring-[#0074FF]/40 hover:border-[#2990CC]"
          />
        </div>

        {(plain.length > 0 || cipher.length > 0) && !isReady && (
          <p className="text-[11px] text-amber-300 bg-amber-950/30 border border-amber-500/30 rounded-lg px-3 py-2">
            {!sameLength
              ? `Os textos precisam ter o mesmo tamanho (${plain.length} vs ${cipher.length}).`
              : `Digite pelo menos ${minChars} letras nos dois campos.`}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || !isReady}
          className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-[#0058B7] to-[#0074FF] hover:from-[#0074FF] hover:to-[#0095FF] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-bold tracking-wider rounded-xl border border-[#00B1FF]/40 shadow-lg shadow-[#0074FF]/20 hover:shadow-[#00B1FF]/30 active:scale-[0.98] transition-all duration-200 cursor-pointer"
        >
          {loading ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              QUEBRANDO CHAVE...
            </>
          ) : (
            <>QUEBRAR MATRIZ-CHAVE SECRETA</>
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

      <div className="lg:col-span-7">
        {!attackResult ? (
          <div className="animate-card-enter h-full min-h-80 flex flex-col items-center justify-center bg-gradient-to-b from-[#213852]/70 to-[#1F2833]/90 rounded-2xl p-8 text-center">
            <p className="text-sm font-bold tracking-wider text-white uppercase">
              Aguardando Interceptação
            </p>
            <p className="text-xs text-slate-300 mt-1.5 max-w-sm leading-relaxed">
              Informe um par de texto claro e cifrado ao lado e clique em{" "}
              <strong className="text-[#5EC5FF]">
                Quebrar Matriz-Chave Secreta
              </strong>{" "}
              para reconstruir a senha por inversão modular.
            </p>
          </div>
        ) : (
          <div className="animate-card-enter relative overflow-hidden bg-gradient-to-b from-[#213852] to-[#1F2833] border border-[#1B4E85]/80 rounded-2xl p-6 shadow-xl space-y-6">
            <div className="absolute -right-12 -top-12 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative flex flex-wrap items-start justify-between gap-4 bg-[#1a1a1a]/80 p-5 rounded-xl border border-emerald-500/40 shadow-inner">
              <div className="flex items-start gap-3.5">
                <div>
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                    Vulnerabilidade Explorada com Sucesso
                  </span>
                  <h4 className="text-lg font-bold text-white mt-0.5">
                    Matriz-Chave Secreta Recuperada
                  </h4>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    Bloco linearmente independente utilizado no ataque:{" "}
                    <span className="font-mono font-bold text-[#5EC5FF] bg-[#213852] px-2 py-0.5 rounded border border-[#0464B3]/60">
                      "{attackResult.used_plaintext_segment}"
                    </span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleCopyKey(attackResult.recovered_key)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl bg-[#292E33] hover:bg-[#1B4E85] text-slate-200 hover:text-white border border-[#1B4E85]/60 transition-all cursor-pointer"
              >
                {copiedKey ? "Chave Copiada" : "Copiar Chave"}
              </button>
            </div>

            <div>
              <div className="flex items-center gap-2.5 mb-3.5">
                <h4 className="text-sm font-bold text-white">
                  Etapas da Engenharia Reversa Matricial:
                </h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <MatrixCard
                  step="Passo 1"
                  title="Matriz P (Claro)"
                  matrix={attackResult.p_matrix}
                  borderClass="border-[#2990CC]"
                  textClass="text-slate-200"
                  stepClass="text-[#2990CC]"
                  cardClass="border-[#1B4E85]/70"
                  delay="80ms"
                />
                <MatrixCard
                  step="Passo 2"
                  title="Inversa P⁻¹ (mod 26)"
                  matrix={attackResult.p_inverse_matrix}
                  borderClass="border-[#00B1FF]"
                  textClass="text-[#5EC5FF]"
                  stepClass="text-[#00B1FF]"
                  cardClass="border-[#1B4E85]/70"
                  delay="160ms"
                />
                <MatrixCard
                  step="Resultado"
                  title="Chave K Extraída"
                  matrix={attackResult.recovered_key}
                  borderClass="border-emerald-400"
                  textClass="text-emerald-400 font-bold text-base"
                  stepClass="text-emerald-400"
                  cardClass="border-emerald-500/50"
                  delay="240ms"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MatrixCard({
  step,
  title,
  matrix,
  borderClass,
  textClass,
  stepClass,
  cardClass,
  delay,
}) {
  return (
    <div
      style={{ animationDelay: delay }}
      className={`animate-card-enter bg-[#1a1a1a]/80 p-4 rounded-xl border ${cardClass} flex flex-col items-center justify-between`}
    >
      <div className="text-center mb-3">
        <span className={`text-[10px] font-bold uppercase tracking-wider ${stepClass}`}>
          {step}
        </span>
        <p className="text-xs font-bold text-white">{title}</p>
      </div>

      <div className="inline-flex items-center gap-2.5 px-3 py-2 bg-[#1F2833] rounded-lg border border-[#292E33]">
        <div className={`w-2 self-stretch border-l-2 border-t-2 border-b-2 ${borderClass} rounded-l-sm`} />
        <div className={`font-mono text-sm ${textClass} space-y-1`}>
          {matrix.map((row, i) => (
            <div key={i} className="flex gap-3 justify-center">
              {row.map((num, cIdx) => (
                <span key={cIdx} className="w-5 text-center">
                  {num}
                </span>
              ))}
            </div>
          ))}
        </div>
        <div className={`w-2 self-stretch border-r-2 border-t-2 border-b-2 ${borderClass} rounded-r-sm`} />
      </div>
    </div>
  );
}