"use client";

import { useEffect, useState } from "react";
import { cypherApi } from "../services/cypherApi";

const PRESETS = {
  2: {
    valid: [
      [3, 3],
      [2, 5],
    ],
    invalid: [
      [2, 4],
      [3, 6],
    ],
    extraValid: [
      [5, 8],
      [17, 3],
    ],
  },
  3: {
    valid: [
      [6, 24, 1],
      [13, 16, 10],
      [20, 17, 15],
    ],
    invalid: [
      [2, 4, 6],
      [1, 2, 3],
      [4, 5, 6],
    ],
    extraValid: [
      [2, 4, 5],
      [9, 2, 1],
      [3, 17, 7],
    ],
  },
};

export default function MatrixEditor({ matrix, setMatrix }) {
  const [validation, setValidation] = useState(null);
  const [isValidating, setIsValidating] = useState(false);
  const size = matrix.length;

  useEffect(() => {
    let active = true;
    setIsValidating(true);

    cypherApi
      .validateKey(matrix)
      .then((res) => {
        if (active) {
          setValidation(res);
          setIsValidating(false);
        }
      })
      .catch((err) => {
        if (active) {
          setValidation({ valid: false, message: err.message });
          setIsValidating(false);
        }
      });

    return () => {
      active = false;
    };
  }, [matrix]);

  const handleSizeChange = (newSize) => {
    setMatrix(PRESETS[newSize].valid.map((row) => [...row]));
  };

  const handleCellChange = (r, c, value) => {
    const parsed = value === "" ? 0 : parseInt(value, 10);
    const updated = matrix.map((row, rIdx) =>
      row.map((cell, cIdx) =>
        rIdx === r && cIdx === c ? (Number.isNaN(parsed) ? 0 : parsed) : cell
      )
    );
    setMatrix(updated);
  };

  const isValid = validation?.valid;

  return (
    <div className="animate-card-enter relative overflow-hidden bg-gradient-to-b from-[#213852] to-[#1F2833] border border-[#1B4E85]/80 rounded-2xl p-6 shadow-xl text-white">

      <div
        className={`absolute -right-12 -top-12 w-44 h-44 rounded-full blur-3xl pointer-events-none transition-colors duration-500 ${
          isValid ? "bg-[#0074FF]/20" : "bg-rose-500/15"
        }`}
      />

      <div className="relative flex flex-wrap items-start justify-between gap-3 mb-5">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#00B1FF]">
            Configuração da Senha
          </span>
          <h3 className="text-lg font-bold text-white tracking-tight mt-0.5">
            Matriz-Chave Secreta
          </h3>
        </div>

        <div className="flex items-center gap-1 bg-[#1a1a1a]/80 p-1 rounded-xl border border-[#292E33]">
          {[2, 3].map((dim) => (
            <button
              key={dim}
              type="button"
              onClick={() => handleSizeChange(dim)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer ${
                size === dim
                  ? "bg-[#0074FF] text-white shadow-md shadow-[#0074FF]/30"
                  : "text-slate-300 hover:text-white hover:bg-[#292E33]"
              }`}
            >
              {dim}×{dim}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-center my-6">
        <div
          className={`relative inline-flex items-center gap-4 bg-[#1a1a1a]/75 px-6 py-6 rounded-2xl border transition-all duration-300 shadow-inner ${
            isValid
              ? "border-[#0464B3]/70 shadow-[#0074FF]/5"
              : "border-rose-500/50 shadow-rose-500/5"
          }`}
        >

          <div
            className={`w-3 self-stretch border-l-[3px] border-t-[3px] border-b-[3px] rounded-l-md transition-colors duration-300 ${
              isValid ? "border-[#00B1FF]" : "border-rose-400"
            }`}
          />

          <div
            className="grid gap-2.5 transition-all duration-300"
            style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
          >
            {matrix.map((row, rIdx) =>
              row.map((val, cIdx) => (
                <input
                  key={`${size}-${rIdx}-${cIdx}`}
                  type="number"
                  value={val}
                  aria-label={`Linha ${rIdx + 1}, Coluna ${cIdx + 1}`}
                  onChange={(e) => handleCellChange(rIdx, cIdx, e.target.value)}
                  className="w-14 h-12 sm:w-16 sm:h-14 p-0 text-center font-mono text-lg sm:text-xl font-bold bg-[#1F2833] border border-[#1B4E85] rounded-xl text-white shadow-sm transition-all duration-200 focus:outline-none focus:scale-105 focus:border-[#00B1FF] focus:bg-[#213852] focus:ring-2 focus:ring-[#0074FF]/40 hover:border-[#2990CC] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              ))
            )}
          </div>

          <div
            className={`w-3 self-stretch border-r-[3px] border-t-[3px] border-b-[3px] rounded-r-md transition-colors duration-300 ${
              isValid ? "border-[#00B1FF]" : "border-rose-400"
            }`}
          />
        </div>
      </div>

      <div className="mb-5">
        <p className="text-[11px] font-medium text-center text-slate-400 mb-2">
          Testar exemplos prontos:
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => setMatrix(PRESETS[size].valid.map((r) => [...r]))}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/25 hover:border-emerald-400/60 active:scale-95 transition-all cursor-pointer"
          >
            Exemplo Válido
          </button>

          <button
            type="button"
            onClick={() =>
              setMatrix(PRESETS[size].extraValid.map((r) => [...r]))
            }
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#0074FF]/20 text-[#5EC5FF] border border-[#0095FF]/40 hover:bg-[#0074FF]/30 hover:border-[#00B1FF]/60 active:scale-95 transition-all cursor-pointer"
          >
            Alternar Válida
          </button>

          <button
            type="button"
            onClick={() => setMatrix(PRESETS[size].invalid.map((r) => [...r]))}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-rose-500/15 text-rose-300 border border-rose-500/40 hover:bg-rose-500/25 hover:border-rose-400/60 active:scale-95 transition-all cursor-pointer"
          >
            Exemplo Inválido
          </button>
        </div>
      </div>

      {validation && (
        <div
          className={`transition-all duration-300 rounded-xl p-4 border ${
            validation.valid
              ? "bg-emerald-950/30 border-emerald-500/40 text-emerald-200"
              : "bg-rose-950/30 border-rose-500/40 text-rose-200"
          }`}
        >
          <div className="flex items-start gap-3">

            <div
              className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                validation.valid
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "bg-rose-500/20 text-rose-400"
              }`}
            >
              {validation.valid ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs sm:text-sm font-bold text-white">
                  {validation.valid
                    ? "Chave Válida (Matriz Invertível)"
                    : "Chave Inválida (Matriz Singular)"}
                </p>
                {isValidating && (
                  <span className="text-[10px] text-[#5EC5FF] animate-pulse">
                    Verificando...
                  </span>
                )}
              </div>

              <p className="text-xs mt-1 leading-relaxed opacity-95">
                {validation.valid
                  ? "A matriz possui uma 'chave reversa' no alfabeto de 26 letras, garantindo que a mensagem cifrada possa ser destrancada depois."
                  : "Atenção: essa combinação tranca a mensagem, mas não existe conta matemática capaz de revertê-la. Escolha outra matriz para não perder o texto."}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}