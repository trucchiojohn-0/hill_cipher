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
  },
};

export default function MatrixEditor({ matrix, setMatrix }) {
  const [validation, setValidation] = useState(null);
  const size = matrix.length;

  useEffect(() => {
    let active = true;
    cypherApi
      .validateKey(matrix)
      .then((res) => active && setValidation(res))
      .catch((err) =>
        active && setValidation({ valid: false, message: err.message })
      );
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

  return (
    <div className="bg-variant_blue border border-slate-800 rounded-xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h3 className="text-base font-semibold text-white">
          Matriz-Chave Secreta
        </h3>
        <div className="flex gap-1.5">
          {[2, 3].map((dim) => (
            <button
              key={dim}
              type="button"
              onClick={() => handleSizeChange(dim)}
              className={`px-3 py-1 text-xs font-medium rounded-lg transition ${
                size === dim
                  ? "bg-background text-white"
                  : "bg-slate-900 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {dim}×{dim}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-center my-5">
        <div className="inline-flex items-center gap-5 bg-white px-5 py-7.5 rounded-lg border border-slate-500">
          <span className="text-9xl font-light text-black-400">[</span>
          <div
            className="grid gap-2"
            style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
          >
            {matrix.map((row, rIdx) =>
              row.map((val, cIdx) => (
                <input
                  key={`${rIdx}-${cIdx}`}
                  type="number"
                  value={val}
                  onChange={(e) => handleCellChange(rIdx, cIdx, e.target.value)}
                  className="w-14 h-12 p-0 text-center font-mono text-lg font-semibold bg-slate-900 border border-slate-700 rounded-md text-white [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              ))
            )}
          </div>
          <span className="text-9xl font-light text-black-400">]</span>
        </div>
      </div>

      <div className="flex justify-center gap-2 mb-4">
        <button
          type="button"
          onClick={() => setMatrix(PRESETS[size].valid.map((r) => [...r]))}
          className="text-xs px-2.5 py-1 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-800/60 hover:bg-emerald-900/50"
        >
        Chave Válida
        </button>
        <button
          type="button"
          onClick={() => setMatrix(PRESETS[size].invalid.map((r) => [...r]))}
          className="text-xs px-2.5 py-1 rounded bg-rose-950/60 text-rose-300 border border-rose-800/60 hover:bg-rose-900/50"
        >
        Chave Singular (Inválida)
        </button>
      </div>

      {validation && (
        <div
          className={`text-xs p-3 rounded-lg border ${
            validation.valid
              ? "bg-emerald-950/40 border-emerald-800/60 text-emerald-300"
              : "bg-rose-950/40 border-rose-800/60 text-rose-300"
          }`}
        >
          <p className="font-semibold">
            {validation.valid ? "Chave Invertível" : "Chave Não Invertível"}
          </p>
          <p className="mt-1 opacity-90">{validation.message}</p>
        </div>
      )}
    </div>
  );
}