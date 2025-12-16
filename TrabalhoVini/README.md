# API de Enquetes (Polls API)

API RESTful para gerenciamento de enquetes, desenvolvida como requisito avaliativo da disciplina de **Programação Web com Node.js**.

O projeto segue os princípios de **Clean Architecture** e **Domain-Driven Design (DDD)**.

## Tecnologias Utilizadas

* **Linguagem:** TypeScript
* **Runtime:** Node.js
* **Framework Web:** Express
* **Banco de Dados:** SQLite (arquivo local `dev.db`)
* **ORM:** Prisma
* **Autenticação:** JWT (JSON Web Token)
* **Ferramentas:** VS Code REST Client (para testes automatizados)

## Funcionalidades

* **Autenticação:** Registro e Login com JWT.
* **Enquetes:** Criar (com validações), Listar e Detalhar.
* **Filtros Avançados:** Filtrar por Categoria, Status e Visibilidade (Public/Private).
* **Regras de Negócio:**
   * Bloqueio de enquetes duplicadas (mesmo título).
   * Encerramento automático ao atingir meta de votos.
   * Voto único por usuário.
* **Resultados:** Cálculo de porcentagem em tempo real.
* **Gerenciamento:** Criador pode estender o prazo ou encerrar manualmente.
* **Extra:** Geração de QR Code para enquetes.

## Como Rodar o Projeto

### Pré-requisitos
* Node.js instalado (v16+).
* Extensão **REST Client** (Huachao Mao) no VS Code.

### Instalação e Execução

1.  **Instale as dependências:**
    ```bash
    npm install
    ```

2.  **Configure o Banco de Dados:**
    Este comando cria o arquivo `dev.db` e gera as tabelas.
    ```bash
    npx prisma migrate dev --name init
    ```

    > **Dica:** Se precisar limpar o banco para re-testar, use: `npx prisma migrate reset --force`

3.  **Inicie o Servidor:**
    ```bash
    npm run dev
    ```
    O servidor rodará em: `http://localhost:3000`

##  Como Testar (Automação Integrada)

O projeto inclui um script de teste inteligente (`api-tests.http`) que **automatiza o fluxo de uso**.

** IMPORTANTE:** Execute as requisições na ordem (de cima para baixo).

1.  Abra o arquivo `api-tests.http`.
2.  Clique em `Send Request` no **Login**.
    * *O script captura o Token automaticamente.*
3.  Clique em `Send Request` em **Criar Enquete**.
    * *O script captura o ID da enquete e das opções automaticamente.*
4.  Clique em `Send Request` em **Votar**.
    * *O script usa os IDs capturados nos passos anteriores.*

**Não é necessário copiar e colar tokens ou IDs manualmente.**

## Documentação das Rotas

### Autenticação
* `POST /auth/register` - Criar conta.
* `POST /auth/login` - Entrar e receber Token.

### Enquetes (Polls)
* `POST /polls` - Criar nova enquete.
* `GET /polls` - Listar todas.
    * **Filtros:** `?category=tech`, `?status=CLOSED`, `?visibility=PUBLIC`
* `GET /polls/:id` - Ver detalhes.
* `POST /polls/:id/close` - Encerrar enquete.
* `PATCH /polls/:id/extend` - Estender prazo.

### Votos
* `POST /polls/:id/votes` - Votar em uma opção.
* `GET /polls/:id/results` - Ver contagem parcial.

### Extras
* `GET /polls/:id/qrcode` - Gerar QR Code (Base64).
* `GET /me/polls/created` - Histórico de criação.
* `GET /me/polls/voted` - Histórico de votos.

## Arquitetura

O sistema foi desenhado separando responsabilidades:
* **Domain:** Regras de negócio puras (Entities, Interfaces).
* **Application:** Casos de uso (Use Cases) que orquestram a lógica.
* **Infrastructure:** Implementação concreta (Banco de Dados, Serviços Externos).
* **Interface:** Camada de entrada (Controllers, Routes).