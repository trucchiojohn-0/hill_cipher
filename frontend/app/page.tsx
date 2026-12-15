"use client";

import { useEffect, useState } from "react";
import { cypherApi } from "../src/services/cypherApi";
import CipherPlayground from "../src/components/cypherPlay";
import KpaAttackLab from "../src/components/attackLab";
import SecurityAnalysis from "../src/components/securityAnalysis";

interface AttackPrefill {
  plaintext: string;
  ciphertext: string;
  size: number;
}

const TABS = [
  {
    id: "playground",
    label: "Demonstração da Cifra de Hill",
    activeClass: "bg-variant_blue text-white",
  },
  {
    id: "attack",
    label: "Laboratório de Ataque",
    activeClass: "bg-variant_blue text-white font-semibold",
  },
  {
    id: "theory",
    label: "Vulnerabilidades na Cibersegurança",
    activeClass: "bg-variant_blue text-white",
  },
];

export default function HomePage() {
  const [activeTab, setActiveTab] = useState("playground");
  const [attackPrefill, setAttackPrefill] = useState<AttackPrefill | null>(null);

  const handleSendToAttackLab = (
    plaintext: string,
    ciphertext: string,
    size: number
  ) => {
    setAttackPrefill({ plaintext, ciphertext, size });
    setActiveTab("attack");
  };

  return (
    <div className="min-h-screen bg-black-400 text-slate-100 flex flex-col">
      <header className="border-b border-slate-800 bg-variant_blue backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-white">
              Cifra de Hill
            </h1>
            <span className="text-white font-mono text-indigo-400">
              CRIPTOGRAFIA E CIBERSEGURANÇA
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
              className={`px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${activeTab === tab.id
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
    </div>
  );
}