import React, { useState } from "react";

const APPLICATIONS = [
  {
    id: "blocks",
    category: "aplicacao",
    title: "Criptografia em Blocos",
    subtitle: "O conceito por trás do AES e TLS",
    description:
      "Antes de Hill, as cifras trocavam uma letra por vez. Ele provou que agrupar dados em blocos e processá-los juntos esconde muito melhor o padrão original — exatamente como os protocolos que protegem senhas e cartões hoje fazem.",
    modernContext:
      "O padrão mundial atual (AES) divide seus arquivos em blocos de 128 bits e aplica transformações matriciais inspiradas nessa mesma lógica.",
  },
  {
    id: "diffusion",
    category: "aplicacao",
    title: "O Princípio da Difusão",
    subtitle: "Misturando pistas para confundir invasores",
    description:
      "Na cibersegurança, 'difusão' significa espalhar a influência de uma única informação por várias partes do texto cifrado. A multiplicação de matrizes faz com que cada letra do resultado dependa de várias letras originais ao mesmo tempo.",
    modernContext:
      "Claude Shannon (pai da teoria da informação) formalizou a difusão como um dos dois pilares obrigatórios de qualquer sistema seguro.",
  },
  {
    id: "pentest",
    category: "aplicacao",
    title: "Laboratório de Criptoanálise",
    subtitle: "Treinamento contra ataques matemáticos",
    description:
      "Na segurança ofensiva e acadêmica, estudar como quebrar a Cifra de Hill ensina analistas a identificarem falhas de linearidade em softwares mal projetados ou protocolos proprietários inseguros.",
    modernContext:
      "Muitos desafios de Capture The Flag (CTF) e auditorias de sistemas legados cobram exatamente a exploração de cifras lineares.",
  },
];

const VULNERABILITIES = [
  {
    id: "kpa",
    category: "vulnerabilidade",
    title: "Fácil de Quebrar com Pistas",
    subtitle: "Ataque de Texto Claro Conhecido (KPA)",
    description:
      "Por usar apenas contas lineares diretas, se um invasor souber um pequeno trecho da mensagem original (como um cabeçalho padrão 'OLA' ou 'DATA') e o texto cifrado correspondente, ele calcula a matriz-chave inteira em milissegundos.",
    modernContext:
      "Algoritmos modernos inserem camadas não lineares (S-Boxes) que quebram essa proporção matemática, tornando a engenharia reversa inviável.",
  },
  {
    id: "avalanche",
    category: "vulnerabilidade",
    title: "Sem 'Efeito Dominó'",
    subtitle: "Ausência de Efeito Avalanche",
    description:
      "Em uma proteção forte, alterar uma única letra muda o arquivo cifrado inteiro. Na Cifra de Hill, alterar uma letra afeta apenas o pequeno bloco onde ela está — o resto da mensagem continua intacto, expondo alterações pontuais.",
    modernContext:
      "Cifras atuais encadeiam os blocos entre si (modos CBC ou GCM), fazendo com que qualquer mudança inicial transforme todo o restante.",
  },
  {
    id: "keys",
    category: "vulnerabilidade",
    title: "Poucas Chaves Válidas",
    subtitle: "Restrição Algébrica no Alfabeto",
    description:
      "Não basta inventar qualquer tabela de números como senha. Se a matriz escolhida não tiver uma 'inversa' compatível com as 26 letras do alfabeto, a mensagem é trancada, mas se torna impossível de decifrar depois.",
    modernContext:
      "Sistemas atuais operam em matemática binária (bits), onde qualquer sequência aleatória de 256 bits funciona perfeitamente como chave.",
  },
  {
    id: "patterns",
    category: "vulnerabilidade",
    title: "Padrões Repetidos Visíveis",
    subtitle: "Determinismo (Sem Aleatoriedade)",
    description:
      "Se a mesma palavra aparecer duas vezes no texto alinhada aos blocos, ela gerará exatamente o mesmo código cifrado. Um analista consegue mapear repetições e deduzir o contexto da conversa sem nem saber a senha.",
    modernContext:
      "Hoje usamos um código aleatório único a cada envio (Nonce/IV), garantindo que enviar 'SIM' duas vezes gere resultados completamente diferentes.",
  },
];

export default function SecurityAnalysis() {
  const [activeTab, setActiveTab] = useState("todos");
  const [expandedId, setExpandedId] = useState(null);

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const renderCard = (item, index) => {
    const isExpanded = expandedId === item.id;

    return (
      <div
        key={item.id}
        style={{ animationDelay: `${index * 100}ms` }}
        className="animate-card-enter bg-gradient-to-b from-[#213852] to-[#1F2833] border border-[#1B4E85]/80 rounded-2xl p-5 flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1"
      >
        <div>
          <h4 className="text-base font-bold text-white mb-1 leading-snug">
            {item.title}
          </h4>
          <p className="text-[11px] font-medium text-[#2990CC] mb-3">
            {item.subtitle}
          </p>

          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            {item.description}
          </p>
        </div>

        <div className="mt-5 pt-3 border-t border-[#1B4E85]/60">
          <button
            onClick={() => toggleExpand(item.id)}
            className="w-full flex items-center justify-between text-xs font-semibold text-[#00B1FF] cursor-pointer py-1"
          >
            <span>
              {item.category === "aplicacao"
                ? "Conexão com a segurança atual"
                : "Como resolvemos isso hoje?"}
            </span>
          </button>

          <div
            className={`grid transition-all duration-300 ease-in-out ${
              isExpanded
                ? "grid-rows-[1fr] opacity-100 mt-2.5"
                : "grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="overflow-hidden">
              <p className="text-xs text-slate-200 bg-[#1a1a1a]/70 p-3 rounded-xl border border-[#0464B3]/50 leading-relaxed">
                {item.modernContext}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 text-white">
      <div className="animate-card-enter relative overflow-hidden bg-gradient-to-r from-[#1F2833] via-[#213852] to-[#1B4E85]/40 border border-[#0464B3]/60 rounded-2xl p-6 shadow-xl">
        <div className="absolute -right-12 -top-12 w-48 h-48 bg-[#0074FF]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 -bottom-16 w-40 h-40 bg-[#00B1FF]/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4 max-w-3xl">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#00B1FF]">
                Análise Criptográfica & Cibersegurança
              </span>
              <h3 className="text-lg md:text-xl font-bold text-white mt-1 tracking-tight">
                Da Teoria Matemática à Proteção de Dados Reais
              </h3>
              <p className="text-sm text-slate-200 mt-2 leading-relaxed">
                Criada em 1929 por Lester S. Hill, esta cifra foi o primeiro passo prático para proteger informações usando{" "}
                <strong className="text-[#5EC5FF] font-semibold">álgebra linear</strong>. Entender como ela funciona — e por que ela falha — revela exatamente como os sistemas de segurança modernos protegem nossas conexões hoje.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 bg-[#1a1a1a]/70 p-1.5 rounded-xl border border-[#292E33] shrink-0 self-start md:self-center">
            {[
              { key: "todos", label: "Visão Geral" },
              { key: "aplicacao", label: "Aplicabilidade" },
              { key: "vulnerabilidade", label: "Vulnerabilidades" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  activeTab === tab.key
                    ? "bg-[#0074FF] text-white shadow-md shadow-[#0074FF]/30"
                    : "text-slate-300 hover:text-white hover:bg-[#292E33]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {(activeTab === "todos" || activeTab === "aplicacao") && (
        <section className="space-y-5">
          <div>
            <h4 className="text-base font-bold text-white">
              Onde a Cifra de Hill se aplica na Segurança Digital?
            </h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {APPLICATIONS.map((item, index) => renderCard(item, index))}
          </div>
        </section>
      )}

      {activeTab === "todos" && (
        <div className="border-t border-[#292E33]" />
      )}

      {(activeTab === "todos" || activeTab === "vulnerabilidade") && (
        <section className="space-y-5">
          <div>
            <h4 className="text-base font-bold text-white">
              Por que ela não é usada para proteger dados hoje?
            </h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {VULNERABILITIES.map((item, index) => renderCard(item, index + 2))}
          </div>
        </section>
      )}
    </div>
  );
}