"use client";

import { useEffect, useState } from "react";
import { cypherApi } from "../services/cypherApi";

export default function KpaAttackLab({ prefillData }) {
  const [plainSample, setPlainSample] = useState("DADOSX");
  const [cipherSample, setCipherSample] = useState("JGZYTV");
  const [matrixSize, setMatrixSize] = useState(2);
  const [attackResult, setAttackResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (prefillData) {
      setPlainSample(prefillData.plaintext);
      setCipherSample(prefillData.ciphertext);
      setMatrixSize(prefillData.size);
      setAttackResult(null);
    }
  }, [prefillData]);

  const handleAttack = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await cypherApi.runKpaAttack(
        plainSample,
        cipherSample,
        matrixSize
      );
      setAttackResult(res);
    } catch (err) {
      setAttackResult(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

      <form
        onSubmit={handleAttack}
        className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4"
      >
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            Criptoanálise Linear
          </span>
          <h3 className="text-base font-semibold text-white mt-0.5">
            Ataque de Texto Claro Conhecido (KPA)
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Um atacante que conhece apenas{" "}
            <strong className="text-slate-200">
              {matrixSize * matrixSize} letras
            </strong>{" "}
            do texto original e seu respectivo cifrado resolve{" "}
            <code className="text-amber-300">K = C · P⁻¹ (mod 26)</code>.
          </p>
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">
            Dimensão Estimada da Chave (n × n)
          </label>
          <select
            value={matrixSize}
            onChange={(e) => setMatrixSize(Number(e.target.value))}
            className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-white"
          >
            <option value={2}>2 × 2 (mínimo 4 caracteres)</option>
            <option value={3}>3 × 3 (mínimo 9 caracteres)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">
            Amostra de Texto Claro Interceptado (P)
          </label>
          <input
            type="text"
            value={plainSample}
            onChange={(e) => setPlainSample(e.target.value)}
            className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono uppercase focus:outline-none focus:border-amber-500"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">
            Texto Cifrado Correspondente (C)
          </label>
          <input
            type="text"
            value={cipherSample}
            onChange={(e) => setCipherSample(e.target.value)}
            className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono uppercase focus:outline-none focus:border-amber-500"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 bg-amber-600 hover:bg-amber-500 text-slate-950 font-semibold rounded-lg transition cursor-pointer"
        >
          {loading ? "Quebrando Chave..." : "Quebrar Matriz-Chave Secreta"}
        </button>

        {error && (
          <div className="p-3 rounded-lg bg-rose-950/50 border border-rose-800 text-rose-300 text-xs">
            {error}
          </div>
        )}
      </form>

      <div className="lg:col-span-7">
        {!attackResult ? (
          <div className="h-full min-h-72 flex flex-col items-center justify-center bg-slate-900/50 border border-dashed border-slate-800 rounded-xl p-8 text-center">
            <p className="text-slate-300 font-medium">
              Aguardando pares (Texto Claro, Texto Cifrado)
            </p>
            <p className="text-xs text-slate-500 mt-1 max-w-md">
              Execute o ataque para observar o algoritmo deslizar sobre os
              blocos até encontrar uma submatriz invertível P e extrair a chave K.
            </p>
          </div>
        ) : (
          <div className="bg-slate-900 border border-amber-500/40 rounded-xl p-5 space-y-5">
            <div className="bg-amber-950/30 border border-amber-500/30 p-4 rounded-lg">
              <span className="text-xs font-semibold uppercase text-amber-400">
                Vulnerabilidade Explorada com Sucesso
              </span>
              <h4 className="text-lg font-bold text-white mt-0.5">
                Matriz-Chave Secreta (K) Recuperada!
              </h4>
              <p className="text-xs text-slate-300 mt-1">
                Segmento invertível utilizado pelo algoritmo:{" "}
                <span className="font-mono font-bold text-amber-300">
                  "{attackResult.used_plaintext_segment}"
                </span>
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
              <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800">
                <p className="text-slate-400 mb-2">Matriz P (Claro)</p>
                {attackResult.p_matrix.map((row, i) => (
                  <div key={i} className="text-slate-200">
                    [ {row.join("  ")} ]
                  </div>
                ))}
              </div>

              <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800">
                <p className="text-slate-400 mb-2">Matriz P⁻¹ (mod 26)</p>
                {attackResult.p_inverse_matrix.map((row, i) => (
                  <div key={i} className="text-indigo-300">
                    [ {row.join("  ")} ]
                  </div>
                ))}
              </div>

              <div className="bg-slate-950 p-3.5 rounded-lg border border-amber-500/40">
                <p className="text-amber-400 font-bold mb-2">Chave K Extraída</p>
                {attackResult.recovered_key.map((row, i) => (
                  <div key={i} className="text-emerald-400 font-bold text-sm">
                    [ {row.join("  ")} ]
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