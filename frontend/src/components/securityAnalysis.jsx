const VULNERABILITIES = [
  {
    title: "1. Vulnerabilidade à Linearidade (Ataque KPA)",
    badge: "Risco Crítico",
    description:
      "A Cifra de Hill opera inteiramente por multiplicação matricial modular: C ≡ K · P (mod 26). Sem operações não lineares, qualquer par de blocos linearmente independentes revela a chave secreta por inversão algébrica direta.",
    comparison:
      "Na criptografia moderna (ex: AES), camadas de substituição não linear (S-Boxes) quebram a relação algébrica entre entrada e saída.",
  },
  {
    title: "2. Ausência de Efeito Avalanche",
    badge: "Difusão Limitada",
    description:
      "Alterar um único caractere do texto claro modifica apenas os caracteres pertencentes ao mesmo bloco de tamanho n, mantendo os demais blocos intactos. Além disso, blocos idênticos sempre geram saídas idênticas (equivalente ao modo ECB inseguro).",
    comparison:
      "Algoritmos atuais utilizam modos de operação com vetor de inicialização (como GCM ou CBC) para garantir que textos iguais gerem cifras distintas.",
  },
  {
    title: "3. Espaço de Chaves Restrito em ℤ₂₆",
    badge: "Restrição Algébrica",
    description:
      "Nem toda matriz quadrada pode ser usada como chave: somente matrizes cujo determinante seja coprimo com 26 (mdc(det(K), 26) = 1) possuem inversa modular para decifragem.",
    comparison:
      "Cifras simétricas contemporâneas operam em corpos finitos binários GF(2⁸), permitindo que qualquer sequência aleatória de 128 ou 256 bits seja uma chave válida.",
  },
];

export default function SecurityAnalysis() {
  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h3 className="text-lg font-semibold text-white">
          Por que a Cifra de Hill não é segura hoje, mas é essencial no ensino?
        </h3>
        <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">
          Proposta por Lester S. Hill em 1929, foi o primeiro sistema
          polialfabético prático baseado em álgebra linear, introduzindo o
          conceito fundamental de <strong className="text-slate-200">difusão em blocos</strong>.
          Contudo, sua estrutura puramente linear a torna inviável para
          proteção de dados reais na segurança digital contemporânea.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {VULNERABILITIES.map((item) => (
          <div
            key={item.title}
            className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between"
          >
            <div>
              <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-800/60 mb-3">
                {item.badge}
              </span>
              <h4 className="text-base font-semibold text-white mb-2">
                {item.title}
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                {item.description}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800 text-xs text-indigo-300">
              <strong>Evolução Moderna:</strong> {item.comparison}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}