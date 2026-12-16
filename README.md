# Álgebra Linear na Prática: Desenvolvimento de um Website Baseado na Cifra de Hill utilizando uma Integração entre Python e JavaScript

![Status](https://img.shields.io/badge/Status-Em%20Desenvolvimento-yellow)
![Python](https://img.shields.io/badge/Backend-Python-blue)
![React](https://img.shields.io/badge/Frontend-React-61DAFB)
![TailwindCSS](https://img.shields.io/badge/Estiliza%C3%A7%C3%A3o-Tailwind%20CSS-38B2AC)

## Sobre o Projeto de Iniciação Científica

Este repositório contém o código-fonte desenvolvido para um projeto de **Iniciação Científica** focado no estudo da **Cifra de Hill** — um algoritmo clássico de criptografia poligráfica baseado em Álgebra Linear.

O principal objetivo da aplicação é demonstrar de forma visual e interativa:
1. Como a matemática matricial (multiplicação de matrizes e aritmética modular) é utilizada para cifrar e decifrar mensagens.
2. O papel histórico e conceitual dessa técnica na evolução da segurança da informação.
3. **As principais vulnerabilidades criptográficas** da Cifra de Hill, com destaque para a quebra da chave por meio de ataques de texto claro conhecido (também conhecido como *Known-Plaintext Attack*).

---

## Principais Tecnologias Utilizadas

- **Backend**
  - **Python:** Responsável pelos cálculos de álgebra linear, inversão de matrizes em aritmética modular ($\pmod{26}$ ou $\pmod{n}$), geração de chaves válidas e simulação de ataques.
  - Bibliotecas principais: `NumPy` (manipulação matricial) e `Flask` (framework voltado para o desenvolvimento de sites e da API do projeto em Python).

- **Frontend**
  - **JavaScript & React:** Construção da interface reativa para visualização passo a passo das matrizes e blocos de texto.
  - **Tailwind CSS:** Framework voltado para a estilização do projeto, proporcionando um layout limpo, responsivo e didático.

---

## Principais Funcionalidades

- **Cifragem e Decifragem Interativa:** Inserção de texto claro e matriz-chave com visualização em tempo real da conversão de caracteres em vetores numéricos e do resultado cifrado.
- **Validação de Matriz-Chave:** Verificação automática se a matriz escolhida é invertível no módulo utilizado (garantindo que $\det(K)$ seja coprimo ao tamanho do alfabeto).
- **Demonstração de Vulnerabilidade (Ataque de Texto Claro Conhecido):** Módulo dedicado a provar matematicamente como um invasor consegue descobrir a matriz-chave $K$ interceptando apenas alguns pares de texto claro e texto cifrado ($C = K \cdot P \pmod{m}$).

---

## Como Executar o Projeto

Para que a aplicação funcione corretamente, o **Backend** e o **Frontend** devem ser executados simultaneamente em **dois terminais separados**.

### Pré-requisitos
- [Git](https://git-scm.com/) para clonar o repositório.
- [Python 3.14+](https://www.python.org/) instalado na máquina *(Recomendado: extensão oficial do Python no VS Code para facilitar o gerenciamento do ambiente)*.
- [Node.js](https://nodejs.org/) (versão LTS) e um gerenciador de pacotes (`npm` ou `yarn`).

### Clonagem do repositório

```bash
git clone [https://github.com/trucchiojohn-0/hill_cipher.git]
cd NOME-DO-REPOSITORIO
```

### Configuração e inicialização do Backend

```bash
# Entre na pasta do backend
cd backend

# Crie o ambiente virtual local
python -m venv venv

# Ative o ambiente virtual (o prefixo "(venv)" deve aparecer no terminal)
# No Windows (PowerShell ou CMD):
venv\Scripts\activate
# No Linux ou macOS:
source venv/bin/activate

# Instale as dependências do Python
pip install -r requirements.txt

# Inicie o servidor Flask
python run.py
```
O servidor da API ficará ativo localmente (por padrão em `http://127.0.0.1:5000`). **Mantenha este terminal aberto.**

### Passo 2: Configurar e iniciar o Frontend

Abra um **novo terminal** na pasta raiz do projeto e execute:

```bash
# Entre na pasta do frontend
cd frontend

# Instale as dependências do projeto
npm install

# Inicie a aplicação web
npm run dev
```
Após iniciar, acesse `http://localhost:3000` no seu navegador para ver a execução do projeto.

---

## Fundamentação Matemática Resumida

Na Cifra de Hill, cada letra é mapeada para um número ($A=0, B=1, \dots, Z=25$). O texto é dividido em blocos de tamanho $n$, formando vetores coluna $P$. A cifragem ocorre através da multiplicação por uma matriz-chave $K$ de dimensão $n \times n$:

$$C \equiv K \cdot P \pmod{26}$$

Para decifrar, é necessário encontrar a matriz inversa modular $K^{-1}$:

$$P \equiv K^{-1} \cdot C \pmod{26}$$

**Por que é vulnerável?**  
Por ser uma transformação puramente linear, a Cifra de Hill não oferece difusão não-linear (presente em cifras modernas como o AES). Se um atacante possuir $n$ blocos linearmente independentes de texto claro e seus respectivos textos cifrados, ele pode montar um sistema linear e isolar a matriz $K$ multiplicando pela inversa dos blocos conhecidos:

$$K \equiv C \cdot P^{-1} \pmod{26}$$

---

## Estrutura do Projeto (MVC)

```text
├── backend/                 # API Flask e motor matemático em Python
│   ├── venv/                # Ambiente virtual (ignorado no Git)
│   ├── requirements.txt     # Dependências Python (Flask, NumPy, etc.)
│   └── run.py               # Ponto de entrada do servidor
├── frontend/                # Interface em React + Tailwind CSS
│   ├── src/
│   │   ├── components/      # CipherPlayground, KpaAttackLab, MatrixEditor, SecurityAnalysis
│   │   └── services/        # Comunicação com a API (cypherApi.js)
│   └── package.json         # Dependências Node.js
└── README.md
```

---

## Licença

Este projeto foi desenvolvido para fins acadêmicos. Sinta-se à vontade para estudar, clonar e contribuir.