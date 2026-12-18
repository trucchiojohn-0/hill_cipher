# Álgebra Linear na Prática: Desenvolvimento de um Website Baseado na Cifra de Hill utilizando uma Integração entre Python e JavaScript

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-7C3AED?style=for-the-badge&logo=tailwindcss&logoColor=white)

## Sobre o Projeto

Este repositório contém o código-fonte desenvolvido para um projeto de **Iniciação Científica** focado no estudo da **Cifra de Hill** — um algoritmo clássico de criptografia poligráfica baseado em Álgebra Linear. O principal objetivo dessa aplicação que utiliza de uma integração entre Javascript e Python é demonstrar de forma visual e interativa ao usuário como a matemática matricial (ou seja, a multiplicação de matrizes) pode ser utilizada para cifrar e decifrar mensagens, assim como seu papel histórico dessa técnica na evolução da cibersegurança e na segurança de dados e suas principais vulnerabilidades criptográficas.

---

## Principais Tecnologias Utilizadas no Projeto

**Backend**
  - **Python:** Responsável pelos cálculos de álgebra linear, inversão de matrizes em aritmética modular ($\pmod{26}$ ou $\pmod{n}$), geração de chaves válidas e simulação de ataques.
  - Bibliotecas principais: `NumPy` (manipulação matricial) e `Flask` (framework voltado para o desenvolvimento de sites e da API do projeto em Python).

**Frontend**
  - **JavaScript & React:** Construção da interface reativa para visualização passo a passo das matrizes e blocos de texto.
  - **Tailwind CSS:** Framework voltado para a estilização do projeto, proporcionando um layout limpo, responsivo e didático.

---

## Principais Funcionalidades

- **Cifragem e Decifragem Interativa:** Inserção de texto claro e matriz-chave com visualização em tempo real da conversão de caracteres em vetores numéricos e do resultado cifrado.
- **Validação de Matriz-Chave:** Verificação automática se a matriz escolhida é invertível no módulo utilizado (garantindo que $\det(K)$ seja coprimo ao tamanho do alfabeto).
- **Demonstração de Vulnerabilidade (Ataque de Texto Claro Conhecido):** Módulo dedicado a demonstrar matematicamente como um invasor consegue descobrir a matriz-chave $K$ interceptando apenas alguns pares de texto claro e texto cifrado ($C = K \cdot P \pmod{m}$).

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
cd hill_cipher
```

### Configuração e inicialização do Backend

```bash
# Entre na pasta do backend
cd backend

# Crie o ambiente virtual local
python -m venv venv

# Instale as dependências do Python
pip install -r requirements.txt

# Inicie o servidor Flask
python run.py
```
O servidor da API ficará ativo localmente (por padrão em `http://127.0.0.1:5000`). **Mantenha este terminal aberto.**

O usuário também pode chegar o **status** do servidor Flask por meio da rota: `http://127.0.0.1:5000/api/v1/cipher/health`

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

## Licença

Este projeto foi desenvolvido para fins acadêmicos. Sinta-se à vontade para estudar, clonar e contribuir com o projeto.
