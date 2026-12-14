"use client";

import { useEffect, useState } from "react";
// @ts-ignore
import { cypherApi } from "../src/services/cypherApi";
// @ts-ignore
import CipherPlayground from "../src/components/cypherPlay";
// @ts-ignore
import KpaAttackLab from "../src/components/attackLab";
// @ts-ignore
import SecurityAnalysis from "../src/components/securityAnalysis";

interface AttackPrefill {
  plaintext: string;
  ciphertext: string;
  size: number;
}

const TABS = [
  {
    id: "playground",
    label: "1. Demonstração Passo a Passo",
    activeClass: "bg-indigo-600 text-white",
  },
  {
    id: "attack",
    label: "2. Laboratório de Ataque (KPA)",
    activeClass: "bg-amber-600 text-slate-950 font-semibold",
  },
  {
    id: "theory",
    label: "3. Vulnerabilidades na Segurança Digital",
    activeClass: "bg-indigo-600 text-white",
  },
];

export default function HomePage() {
  const [activeTab, setActiveTab] = useState("playground");
  const [apiOnline, setApiOnline] = useState(false);
  const [attackPrefill, setAttackPrefill] = useState<AttackPrefill | null>(null);

  useEffect(() => {
    cypherApi
      .checkHealth()
      .then(() => setApiOnline(true))
      .catch(() => setApiOnline(false));
  }, []);

  const handleSendToAttackLab = (
    plaintext: string,
    ciphertext: string,
    size: number
  ) => {
    setAttackPrefill({ plaintext, ciphertext, size });
    setActiveTab("attack");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="border-b border-slate-800 bg-slate-900/70 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-mono text-indigo-400">
              INICIAÇÃO CIENTÍFICA • SEGURANÇA DE DADOS
            </span>
            <h1 className="text-xl font-bold text-white">
              Simulador Educacional da Cifra de Hill
            </h1>
          </div>

          <div className="flex items-center gap-2 text-xs bg-slate-950 px-3 py-1.5 rounded-full border border-slate-800">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                apiOnline ? "bg-emerald-400 animate-pulse" : "bg-rose-500"
              }`}
            />
            <span className="text-slate-300">
              API Flask (5000):{" "}
              <strong>{apiOnline ? "Conectada" : "Offline"}</strong>
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto px-4 py-6 flex-1 space-y-6">
        <nav className="flex flex-wrap gap-2 border-b border-slate-800 pb-4">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                activeTab === tab.id
                  ? tab.activeClass
                  : "bg-slate-900 text-slate-400 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {activeTab === "playground" && (
          <CipherPlayground onSendToAttackLab={handleSendToAttackLab} />
        )}
        {activeTab === "attack" && <KpaAttackLab prefillData={attackPrefill} />}
        {activeTab === "theory" && <SecurityAnalysis />}
      </main>

      <footer className="border-t border-slate-900 py-4 text-center text-xs text-slate-500">
        Arquitetura MVC • Frontend React (Next.js) + Tailwind CSS • Backend
        RESTful Python (Flask + NumPy)
      </footer>
    </div>
  );
}