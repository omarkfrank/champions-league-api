# 🏆 Champions League API

API REST profissional para consultar e manipular dados de uma competição inspirada na Champions League, construída com **Node.js**, **TypeScript**, **Express 5** e arquitetura em camadas inspirada em **Clean Architecture**.

O projeto foi desenvolvido com foco em **portfólio backend**, demonstrando separação de responsabilidades, regras de negócio, autenticação administrativa, testes automatizados, documentação OpenAPI, collection Postman e boas práticas de organização de código.

---

## 📌 Sobre o Projeto

A API permite gerenciar:

- equipes;
- jogadores;
- partidas;
- resultados;
- classificação automática;
- seed de dados para demonstração;
- autenticação administrativa via Bearer Token.

A proposta não é apenas entregar um CRUD, mas sim uma API organizada por domínio, com regras de negócio isoladas do framework HTTP e preparada para evolução futura com banco de dados, Docker, cache, CI/CD e integração com provedores externos.

---

## 🚀 Tecnologias Utilizadas

- **Node.js 24+**
- **TypeScript**
- **Express 5**
- **Zod**
- **Helmet**
- **CORS**
- **Compression**
- **express-rate-limit**
- **Pino Logger**
- **Node Test Runner**
- **Supertest**
- **OpenAPI 3.1**
- **Postman Collection**
- **Bearer Token com HMAC SHA-256**

---

## 🧱 Arquitetura

A arquitetura segue uma separação em camadas inspirada em Clean Architecture:

```txt
Cliente → Routes → Middlewares → Controllers → Use Cases → Domain → Repository Interface → Repository Implementation
```

### Regras arquiteturais aplicadas

- Controllers não possuem regra de negócio.
- Use cases não dependem do Express.
- Entidades de domínio não conhecem HTTP nem banco de dados.
- Repositórios são acessados por contrato.
- Infraestrutura implementa contratos definidos nas camadas internas.
- Middlewares cuidam de autenticação, erros, logs e rotas inexistentes.
- Validações de entrada ficam separadas em schemas com Zod.
- Cada arquivo possui responsabilidade única.

---

## 📁 Estrutura de Pastas

```txt
src
├── app
│   ├── app.ts
│   ├── routes.ts
│   └── middlewares
│       ├── error-handler.middleware.ts
│       ├── not-found.middleware.ts
│       ├── request-logger.middleware.ts
│       └── require-authentication.middleware.ts
│
├── config
│   └── env.ts
│
├── modules
│   ├── auth
│   ├── health
│   ├── teams
│   ├── players
│   ├── matches
│   ├── standings
│   └── seeds
│
├── shared
│   ├── errors
│   ├── http
│   └── logger
│
└── server.ts
```

Cada módulo principal segue o padrão:

```txt
module
├── domain
├── application
├── infrastructure
└── presentation
```

---

## 🧩 Diagrama UML do Domínio

```mermaid
classDiagram
    direction LR

    class Team {
        +string id
        +string name
        +string slug
        +string country
        +string coach
        +string stadium
        +boolean isActive
    }

    class Player {
        +string id
        +string teamId
        +string name
        +PlayerPosition position
        +number shirtNumber
        +string nationality
        +string birthDate
        +boolean isActive
    }

    class PlayerPosition {
        <<enumeration>>
        GOALKEEPER
        DEFENDER
        MIDFIELDER
        FORWARD
    }

    class Match {
        +string id
        +string homeTeamId
        +string awayTeamId
        +MatchStage stage
        +number matchday
        +Date matchDate
        +MatchStatus status
        +number homeScore
        +number awayScore
    }

    class MatchStage {
        <<enumeration>>
        LEAGUE_PHASE
        ROUND_OF_16
        QUARTER_FINAL
        SEMI_FINAL
        FINAL
    }

    class MatchStatus {
        <<enumeration>>
        SCHEDULED
        LIVE
        FINISHED
        CANCELED
    }

    class Standing {
        +number position
        +string teamId
        +string teamName
        +string teamSlug
        +string country
        +number played
        +number wins
        +number draws
        +number losses
        +number goalsFor
        +number goalsAgainst
        +number goalDifference
        +number points
    }

    class AdminUser {
        +string id
        +string email
        +string role
    }

    class AuthTokenPayload {
        +string sub
        +string email
        +string role
        +number iat
        +number exp
    }

    Team "1" --> "many" Player : possui
    Team "1" --> "many" Match : mandante/visitante
    Player --> PlayerPosition : usa
    Match --> MatchStage : usa
    Match --> MatchStatus : usa
    Standing --> Team : classifica
    AdminUser --> AuthTokenPayload : autentica
```

---

## 🔄 Fluxo das Camadas

```mermaid
flowchart LR
    Client[Cliente / Front-end / Mobile] --> Routes[Express Routes]
    Routes --> Middlewares[Middlewares]
    Middlewares --> Controller[Controllers]
    Controller --> Validator[Validação com Zod]
    Validator --> UseCase[Casos de Uso]
    UseCase --> Domain[Entidades e Regras de Negócio]
    UseCase --> RepositoryInterface[Interfaces de Repositório]
    RepositoryInterface --> RepositoryImpl[Repositórios em Memória]
```

---

## ⚙️ Como Rodar Localmente

### 1. Clonar o repositório

```bash
git clone https://github.com/omarkfrank/champions-league-api.git
cd champions-league-api
```

### 2. Instalar dependências

```bash
npm install
```

### 3. Configurar variáveis de ambiente

Crie um arquivo `.env` baseado no `.env.example`:

```bash
cp .env.example .env
```

No Windows PowerShell, use:

```powershell
Copy-Item .env.example .env
```

### 4. Executar em desenvolvimento

```bash
npm run dev
```

A API será iniciada em:

```txt
http://localhost:3333
```

Health check:

```txt
http://localhost:3333/api/v1/health
```

---

## 🔐 Autenticação Administrativa

As rotas de leitura são públicas. As rotas de escrita exigem autenticação com Bearer Token.

### Login administrativo

```http
POST /api/v1/auth/login
```

Payload local padrão:

```json
{
  "email": "admin@champions.local",
  "password": "admin123"
}
```

Exemplo de header para rotas protegidas:

```http
Authorization: Bearer SEU_TOKEN_AQUI
```

Rotas protegidas:

```http
POST   /api/v1/teams
PUT    /api/v1/teams/:id
DELETE /api/v1/teams/:id

POST   /api/v1/players
PUT    /api/v1/players/:id
DELETE /api/v1/players/:id

POST   /api/v1/matches
PATCH  /api/v1/matches/:id/result
DELETE /api/v1/matches/:id

POST   /api/v1/seeds/champions-league
```

---

## 📌 Endpoints Principais

```http
GET    /
GET    /api/v1/health

POST   /api/v1/auth/login

GET    /api/v1/teams
GET    /api/v1/teams/:id
POST   /api/v1/teams
PUT    /api/v1/teams/:id
DELETE /api/v1/teams/:id

GET    /api/v1/players
GET    /api/v1/players/:id
GET    /api/v1/teams/:teamId/players
POST   /api/v1/players
PUT    /api/v1/players/:id
DELETE /api/v1/players/:id

GET    /api/v1/matches
GET    /api/v1/matches?status=FINISHED
GET    /api/v1/matches/:id
POST   /api/v1/matches
PATCH  /api/v1/matches/:id/result
DELETE /api/v1/matches/:id

GET    /api/v1/standings

POST   /api/v1/seeds/champions-league
```

---

## 🧪 Testes e Qualidade

O projeto possui testes de integração HTTP, testes de domínio e testes de casos de uso.

```bash
npm run typecheck
npm run test
npm run test:unit
npm run test:http
npm run build
npm run check
```

Script principal de validação:

```bash
npm run check
```

Esse comando executa:

```txt
TypeScript typecheck → Testes automatizados → Build
```

---

## 🌱 Seed de Demonstração

Para popular a API com dados de exemplo:

```http
POST /api/v1/seeds/champions-league
```

Depois consulte:

```http
GET /api/v1/teams
GET /api/v1/players
GET /api/v1/matches
GET /api/v1/standings
```

A seed é idempotente, ou seja, pode ser executada mais de uma vez sem duplicar dados.

---

## 📖 Documentação da API

```txt
docs
├── architecture.md
├── api-reference.md
├── openapi.yaml
└── postman
    ├── champions-league-api.postman_collection.json
    └── champions-league-api.postman_environment.json
```

### REST Client

Arquivo para testes manuais no VS Code:

```txt
requests/api.http
```

### Postman

Importe os arquivos:

```txt
docs/postman/champions-league-api.postman_collection.json
docs/postman/champions-league-api.postman_environment.json
```

### OpenAPI

O contrato formal da API está em:

```txt
docs/openapi.yaml
```

Esse arquivo pode ser aberto no Swagger Editor, Swagger UI, Redoc, Postman ou extensões do VS Code.

---

## 🧠 Regras de Negócio Implementadas

- Não é permitido cadastrar equipes com slug duplicado.
- Jogadores só podem ser cadastrados em equipes existentes.
- Número de camisa não pode repetir dentro da mesma equipe.
- Uma equipe não pode jogar contra ela mesma.
- Partidas criadas começam com status `SCHEDULED`.
- Ao registrar resultado, a partida muda para `FINISHED`.
- A classificação considera apenas partidas finalizadas.
- Vitória soma 3 pontos.
- Empate soma 1 ponto.
- Derrota soma 0 pontos.
- O saldo de gols é calculado automaticamente.
- A classificação é ordenada por pontos, saldo de gols, gols pró e nome da equipe.
- Rotas administrativas exigem Bearer Token.
- Seed de desenvolvimento é bloqueada em ambiente de produção.

---

## 📚 Scripts Disponíveis

```bash
npm run dev        # Executa a API em modo desenvolvimento
npm run typecheck  # Verifica erros de TypeScript
npm run test       # Executa todos os testes
npm run test:unit  # Executa testes de domínio e casos de uso
npm run test:http  # Executa testes de integração HTTP
npm run build      # Compila o projeto para dist
npm run start      # Executa a versão compilada
npm run check      # Typecheck + testes + build
```

---

## 🗺️ Roadmap Futuro

- Persistência com banco de dados relacional.
- Docker e Docker Compose.
- Pipeline CI/CD com GitHub Actions.
- Refresh token.
- Roles e permissões mais granulares.
- Paginação e filtros avançados.
- Cache para rankings e consultas públicas.
- Deploy em ambiente cloud.
- Integração futura com API externa de futebol.

---

## 👨‍💻 Autor

Desenvolvido por **Mark Frank** como projeto de portfólio backend com foco em **Node.js**, **TypeScript**, **Express**, **Clean Architecture**, **Clean Code**, testes automatizados e documentação profissional de API REST.

---

## 📚 Referências Técnicas e Bibliográficas

Este projeto foi desenvolvido com base em boas práticas modernas de desenvolvimento backend, arquitetura em camadas, Clean Architecture, princípios de responsabilidade única, validação de dados, segurança em APIs REST, documentação técnica e testes automatizados.

As referências abaixo foram utilizadas como base conceitual, técnica e bibliográfica para apoiar decisões de arquitetura, organização do código, segurança, documentação e qualidade do projeto.

---

### 🟢 Node.js e Runtime JavaScript

- **Node.js Documentation**
  Documentação oficial do Node.js, utilizada como referência para runtime, módulos nativos, execução de aplicações server-side e recursos internos da plataforma.
  https://nodejs.org/en/docs

- **Node.js Test Runner**
  Referência oficial para o uso do módulo nativo `node:test`, utilizado nos testes automatizados do projeto.
  https://nodejs.org/api/test.html

- **Node.js Assert API**
  Referência oficial para o uso do módulo `node:assert/strict`, aplicado nas validações dos testes unitários e de domínio.
  https://nodejs.org/api/assert.html

- **Node.js TypeScript Support**
  Referência sobre integração entre Node.js e TypeScript, incluindo suporte a módulos, configurações e boas práticas de uso.
  https://nodejs.org/api/typescript.html

---

### 🔵 TypeScript

- **TypeScript Documentation**
  Documentação oficial do TypeScript, utilizada como referência para tipagem estática, configuração do compilador, módulos e boas práticas de desenvolvimento.
  https://www.typescriptlang.org/docs/

- **TSConfig Reference**
  Referência oficial das opções do `tsconfig.json`, utilizada para configurar `strict`, `moduleResolution`, `NodeNext`, `types`, `rootDir`, `outDir` e separação entre build e typecheck.
  https://www.typescriptlang.org/tsconfig/

---

### ⚙️ Express e APIs REST

- **Express.js Documentation**
  Documentação oficial do Express, utilizada como base para criação de rotas, middlewares, controllers e estrutura da aplicação HTTP.
  https://expressjs.com/

- **Express Routing**
  Referência oficial para organização de rotas HTTP, parâmetros de rota e separação entre endpoints da aplicação.
  https://expressjs.com/en/guide/routing.html

- **Express Middleware**
  Referência oficial para uso de middlewares, aplicada no projeto em autenticação, tratamento de erros, logs e segurança.
  https://expressjs.com/en/guide/using-middleware.html

- **Express Security Best Practices**
  Guia oficial de boas práticas de segurança para aplicações Express, utilizado como referência para proteção de headers, validação de entrada, CORS, rate limit e cuidados com ambiente de produção.
  https://expressjs.com/en/advanced/best-practice-security.html

- **Express Performance Best Practices**
  Guia oficial de boas práticas de performance e confiabilidade em produção para aplicações Express.
  https://expressjs.com/en/advanced/best-practice-performance.html

- **Express Health Checks and Graceful Shutdown**
  Referência para implementação de health check e encerramento gracioso da aplicação.
  https://expressjs.com/en/advanced/healthcheck-graceful-shutdown.html

---

### 🧱 Arquitetura, Clean Code e Modelagem

- **MARTIN, Robert C. — Clean Architecture: A Craftsman's Guide to Software Structure and Design.**
  Referência conceitual para separação de responsabilidades, independência de frameworks, casos de uso, entidades e camadas de aplicação.

- **MARTIN, Robert C. — Clean Code: A Handbook of Agile Software Craftsmanship.**
  Referência para legibilidade, organização de código, nomes expressivos, funções pequenas e manutenção de software.

- **EVANS, Eric — Domain-Driven Design: Tackling Complexity in the Heart of Software.**
  Referência conceitual para modelagem de domínio, entidades, repositórios, regras de negócio e linguagem ubíqua.

- **FOWLER, Martin — Patterns of Enterprise Application Architecture.**
  Referência para padrões de arquitetura corporativa, camadas, repositórios, serviços de aplicação e separação entre domínio e infraestrutura.

- **FOWLER, Martin — Dependency Injection.**
  Referência conceitual para inversão de dependência e desacoplamento entre casos de uso e implementações concretas.
  https://martinfowler.com/articles/injection.html

---

### ✅ Validação de Dados

- **Zod Documentation**
  Documentação oficial da biblioteca Zod, utilizada para validação de schemas, payloads HTTP e segurança na entrada de dados.
  https://zod.dev/

- **Zod GitHub Repository**
  Repositório oficial da biblioteca Zod, utilizado como referência complementar para validação TypeScript-first.
  https://github.com/colinhacks/zod

---

### 🔐 Segurança em APIs

- **Helmet Documentation**
  Referência da biblioteca Helmet, utilizada para adicionar headers HTTP de segurança em aplicações Express.
  https://helmetjs.github.io/

- **Helmet NPM Package**
  Pacote oficial do Helmet no npm.
  https://www.npmjs.com/package/helmet

- **Express Rate Limit Documentation**
  Referência da biblioteca `express-rate-limit`, utilizada para limitar requisições repetidas e reduzir abuso em endpoints públicos.
  https://express-rate-limit.mintlify.app/

- **OWASP API Security Top 10**
  Referência de mercado para riscos comuns em APIs, como autenticação fraca, autorização incorreta, exposição excessiva de dados e falhas de validação.
  https://owasp.org/www-project-api-security/

---

### 🧾 Autenticação e Tokens

- **JWT Introduction — jwt.io**
  Referência conceitual sobre JSON Web Tokens, estrutura de token, claims e assinatura.
  https://jwt.io/introduction

- **RFC 7519 — JSON Web Token (JWT)**
  Especificação formal do padrão JSON Web Token.
  https://www.rfc-editor.org/rfc/rfc7519

- **Node.js Crypto API**
  Referência oficial do módulo `node:crypto`, utilizado como base para assinatura HMAC SHA-256 no serviço de autenticação.
  https://nodejs.org/api/crypto.html

---

### 📋 Documentação de API

- **OpenAPI Specification**
  Especificação oficial utilizada para documentar endpoints, schemas, parâmetros, autenticação e respostas da API.
  https://swagger.io/specification/

- **OpenAPI Initiative**
  Fonte oficial da OpenAPI Initiative, mantida pela Linux Foundation, utilizada como referência para documentação padronizada de APIs HTTP.
  https://www.openapis.org/

- **Swagger Documentation**
  Referência complementar para entendimento e estruturação de arquivos OpenAPI.
  https://swagger.io/docs/specification/

- **Postman Learning Center**
  Referência para criação, importação e uso de collections e environments no Postman.
  https://learning.postman.com/docs/introduction/overview/

---

### 🧪 Testes Automatizados

- **Node.js Test Runner**
  Referência oficial utilizada para estruturar testes com `node:test`, sem dependência obrigatória de frameworks externos.
  https://nodejs.org/api/test.html

- **Supertest NPM Package**
  Biblioteca utilizada para testes de integração HTTP da API Express.
  https://www.npmjs.com/package/supertest

---

### 📊 Logs e Observabilidade

- **Pino Documentation**
  Referência do logger Pino, utilizado para logs estruturados em JSON, úteis em ambientes de desenvolvimento, produção e observabilidade.
  https://getpino.io/

- **Pino GitHub Repository**
  Repositório oficial do Pino, utilizado como referência complementar de configuração e uso.
  https://github.com/pinojs/pino

---

### 🧩 Diagramas e Documentação Visual

- **Mermaid Documentation**
  Referência utilizada para criação dos diagramas UML e fluxos de arquitetura renderizados diretamente no GitHub.
  https://mermaid.js.org/

- **GitHub Markdown Documentation**
  Referência para escrita e renderização de documentação em Markdown no GitHub.
  https://docs.github.com/en/get-started/writing-on-github

---

### 🏟️ Contexto do Domínio

- **UEFA Champions League — Official Website**
  Referência pública sobre o contexto esportivo da Champions League, utilizada apenas como inspiração de domínio para modelagem de equipes, jogadores, partidas e classificação.
  https://www.uefa.com/uefachampionsleague/

> Observação: este projeto é educacional e foi desenvolvido para fins de estudo e portfólio. Os dados utilizados em seeds e exemplos são demonstrativos. O projeto não possui vínculo oficial com a UEFA ou com a Champions League.

---

### 🎯 Síntese das Decisões Técnicas

As referências acima contribuíram para as seguintes decisões de projeto:

- Uso de **Node.js + TypeScript** para construção de uma API tipada e moderna.
- Uso de **Express** como framework HTTP leve e flexível.
- Organização baseada em **Clean Architecture** e separação por módulos.
- Aplicação de **Single Responsibility Principle** na divisão dos arquivos.
- Separação entre **controllers**, **use cases**, **entities**, **repositories** e **infrastructure**.
- Validação de entrada com **Zod**.
- Segurança básica com **Helmet**, **CORS**, **Rate Limit** e autenticação por Bearer Token.
- Testes com **node:test**, **assert** e **Supertest**.
- Documentação técnica com **OpenAPI**, **Postman**, **REST Client**, **Markdown** e **Mermaid**.
- Logs estruturados com **Pino**.
- Preparação do projeto para evolução futura com banco de dados, Docker, deploy e integração com provedores externos.

---

## 📄 Licença

Este projeto está sob a licença MIT.
