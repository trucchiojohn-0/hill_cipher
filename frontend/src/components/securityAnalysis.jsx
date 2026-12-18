import React, { useState } from "react";

const APPLICATIONS = [
  {
    id: "blocks",
    category: "aplicacao",
    title: "Cifrando em Grupos",
    subtitle: "O conceito por trás da segurança atual",
    description:
      "Em vez de trocar uma letra por vez, a Cifra de Hill junta as letras em grupos de 2 ou 3 e embaralha tudo de uma só vez. É essa mesma ideia que protege senhas e dados bancários na internet hoje.",
    modernContext:
      "O padrão usado atualmente (chamado AES) faz algo parecido, mas divide seus arquivos em blocos muito maiores e usa contas bem mais complexas.",
  },
  {
    id: "diffusion",
    category: "aplicacao",
    title: "Mistura de Pistas",
    subtitle: "O princípio da difusão",
    description:
      "Quando você cifra uma palavra aqui no app, cada letra do resultado final depende de várias letras originais ao mesmo tempo. Isso ajuda a esconder quais letras aparecem mais vezes no texto.",
    modernContext:
      "Na segurança digital, chamamos isso de 'difusão': espalhar a informação para que ninguém consiga adivinhar o texto olhando apenas para letras soltas.",
  },
  {
    id: "pentest",
    category: "aplicacao",
    title: "Treino de Segurança",
    subtitle: "Aprendendo a achar falhas",
    description:
      "Estudar como quebrar a Cifra de Hill no laboratório ao lado ajuda a entender, na prática, por que alguns sistemas antigos ou mal feitos conseguem ser invadidos usando apenas matemática.",
    modernContext:
      "Muitos testes e competições de cibersegurança usam cifras simples como esta para treinar especialistas a reconhecerem pontos fracos em códigos reais.",
  },
];

const vulnerabilities = [
  {
    id: "kpa",
    category: "vulnerabilidade",
    title: "Fácil de Quebrar com Pistas",
    subtitle: "Ataque de Texto Claro Conhecido (KPA)",
    description:
      "Como o cálculo é direto, se alguém souber apenas um pequeno pedaço do texto original e o resultado cifrado correspondente (como no laboratório ao lado), consegue descobrir a matriz-chave secreta em segundos.",
    modernContext:
      "Os sistemas modernos adicionam passos que embaralham a lógica matemática, impedindo que alguém descubra a senha mesmo sabendo parte da mensagem.",
  },
  {
    id: "avalanche",
    category: "vulnerabilidade",
    title: "Sem 'Efeito Dominó'",
    subtitle: "Mudanças ficam isoladas",
    description:
      "Se você mudar apenas uma letra da mensagem original, só aquele pequeno grupo de 2 ou 3 letras muda no resultado cifrado. O resto do texto continua exatamente igual.",
    modernContext:
      "Hoje, os algoritmos ligam um bloco ao outro: se você alterar uma única letra no começo, o texto cifrado inteiro muda completamente.",
  },
  {
    id: "keys",
    category: "vulnerabilidade",
    title: "Nem Toda Chave Funciona",
    subtitle: "Exigência da matriz inversa",
    description:
      "Você não pode escolher qualquer conjunto de números para a senha. Se a matriz não tiver uma 'inversa' válida para as 26 letras do alfabeto, a mensagem é embaralhada, mas ninguém consegue desfazê-la depois.",
    modernContext:
      "A criptografia moderna trabalha com bits (zeros e uns), permitindo que qualquer combinação aleatória de números vire uma senha válida e segura.",
  },
  {
    id: "patterns",
    category: "vulnerabilidade",
    title: "Padrões Repetidos",
    subtitle: "Mesma entrada, mesma saída",
    description:
      "Se a mesma palavra aparecer duas vezes no texto na mesma posição do bloco, ela vai gerar exatamente o mesmo código cifrado. Isso dá pistas para quem está tentando espiar a conversa.",
    modernContext:
      "Na internet atual, adicionamos um número aleatório diferente a cada envio. Assim, mandar a mesma mensagem duas vezes gera códigos totalmente diferentes.",
  },
];

export default function SecurityAnalysis() {
  const [activeTab, setActiveTab] = useState("todos");
  const [expandedId, setExpandedId] = useState(null);

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const renderCard = (item, i) => {
    const isExpanded = expandedId === item.id;

    return (
      <div
        key={item.id}
        style={{ animationDelay: `${i * 100}ms` }}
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
                ? "Como isso é usado hoje?"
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
                Criada em 1929 por Lester S. Hill, esta cifra mostrou como proteger mensagens usando{" "}
                <strong className="text-[#5EC5FF] font-semibold">matrizes</strong>. Ver como ela funciona — e como é fácil de quebrar no laboratório ao lado — ajuda a entender por que a segurança moderna precisa ir além da matemática básica.
              </p>
            </div>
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
            {APPLICATIONS.map((item, i) => renderCard(item, i))}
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

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-start">
            {vulnerabilities.map((item, i) => renderCard(item, i + 2))}
          </div>
        </section>
      )}
    </div>
  );
}