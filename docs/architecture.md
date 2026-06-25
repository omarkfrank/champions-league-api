# Arquitetura — Champions League API

Este documento registra as decisões arquiteturais do projeto.

## Estilo arquitetural

O projeto usa uma arquitetura em camadas inspirada em Clean Architecture.

A ideia central é proteger as regras de negócio contra detalhes externos como Express, banco de dados, bibliotecas HTTP ou provedores de terceiros.

## Camadas

### Presentation

Responsável por receber requisições HTTP e devolver respostas.

Contém:

- controllers;
- routes;
- schemas de validação de entrada.

### Application

Responsável por orquestrar regras de negócio através de casos de uso.

Contém:

- use cases;
- DTOs;
- interfaces de entrada e saída quando necessário.

### Domain

Responsável pelo coração do negócio.

Contém:

- entidades;
- value objects;
- enums;
- contratos de repositório;
- regras puras de negócio.

### Infrastructure

Responsável por detalhes externos.

Contém:

- implementações de repositórios;
- persistência em memória;
- integração futura com banco de dados;
- integração futura com APIs externas.

## Regras de dependência

Camadas externas podem depender das internas, mas camadas internas não devem depender das externas.

```txt
Presentation → Application → Domain
Infrastructure → Domain/Application contracts
```

## Regras de negócio planejadas

1. Não cadastrar equipe com slug repetido.
2. Jogador precisa pertencer a uma equipe existente.
3. Partida não pode ter a mesma equipe como mandante e visitante.
4. Resultado só pode ser registrado em partida existente.
5. Classificação considera apenas partidas finalizadas.
6. Vitória soma 3 pontos.
7. Empate soma 1 ponto.
8. Derrota soma 0 pontos.
9. Saldo de gols é gols pró menos gols contra.
10. Ordenação da tabela: pontos, saldo de gols e gols pró.

## Módulo Teams — Implementado na Etapa 02

O módulo Teams foi implementado seguindo a divisão por camadas:

```txt
teams
├── domain
│   ├── team.entity.ts
│   ├── team.repository.ts
│   └── value-objects
│       └── team-slug.value-object.ts
├── application
│   ├── dtos
│   └── use-cases
├── infrastructure
│   └── repositories
│       └── in-memory-team.repository.ts
├── presentation
│   ├── schemas
│   ├── team.controller.ts
│   └── team.routes.ts
└── teams.container.ts
```

### Responsabilidades

- `team.entity.ts`: representa a entidade principal do domínio.
- `team-slug.value-object.ts`: centraliza a normalização de slugs.
- `team.repository.ts`: define o contrato de persistência.
- `in-memory-team.repository.ts`: implementa persistência temporária em memória.
- `create-team.use-case.ts`: aplica a regra de criação e evita slug duplicado.
- `update-team.use-case.ts`: atualiza dados mantendo a unicidade do slug.
- `team.controller.ts`: adapta HTTP para casos de uso.
- `team.routes.ts`: registra endpoints Express.
- `teams.container.ts`: centraliza a composição das dependências do módulo.

## Módulo Players — Implementado na Etapa 03

O módulo Players foi implementado mantendo a mesma divisão em camadas e adicionando uma relação direta com o módulo Teams.

```txt
players
├── domain
│   ├── player.entity.ts
│   ├── player-position.ts
│   └── player.repository.ts
├── application
│   ├── dtos
│   └── use-cases
├── infrastructure
│   └── repositories
│       └── in-memory-player.repository.ts
├── presentation
│   ├── schemas
│   ├── player.controller.ts
│   └── player.routes.ts
└── players.container.ts
```

### Responsabilidades

- `player.entity.ts`: representa a entidade principal do domínio de jogadores.
- `player-position.ts`: centraliza as posições aceitas pelo negócio.
- `player.repository.ts`: define o contrato de persistência do módulo.
- `in-memory-player.repository.ts`: implementa persistência temporária em memória.
- `create-player.use-case.ts`: cria jogador validando equipe existente e camisa única por equipe.
- `find-players-by-team.use-case.ts`: lista jogadores vinculados a uma equipe existente.
- `update-player.use-case.ts`: atualiza jogador protegendo consistência entre equipe e número da camisa.
- `player.controller.ts`: adapta requisições HTTP para casos de uso.
- `player.routes.ts`: registra endpoints Express do módulo.
- `players.container.ts`: centraliza a composição das dependências do módulo.

### Regras de negócio implementadas

1. Jogador só pode ser criado se a equipe existir.
2. Uma equipe não pode ter dois jogadores com o mesmo número de camisa.
3. A posição do jogador precisa estar entre os valores aceitos pelo domínio.
4. A listagem por equipe valida se a equipe existe antes de retornar os jogadores.
5. Atualizações revalidam equipe e número de camisa quando esses dados são alterados.

## Módulo Matches — Implementado na Etapa 04

O módulo Matches foi implementado para representar partidas da Champions League, conectando duas equipes e preparando a base para o futuro cálculo de classificação.

```txt
matches
├── domain
│   ├── match.entity.ts
│   ├── match-stage.ts
│   ├── match-status.ts
│   └── match.repository.ts
├── application
│   ├── dtos
│   └── use-cases
├── infrastructure
│   └── repositories
│       └── in-memory-match.repository.ts
├── presentation
│   ├── schemas
│   ├── match.controller.ts
│   └── match.routes.ts
└── matches.container.ts
```

### Responsabilidades

- `match.entity.ts`: representa a entidade principal do domínio de partidas.
- `match-stage.ts`: centraliza as fases aceitas pela competição.
- `match-status.ts`: centraliza os status possíveis de uma partida.
- `match.repository.ts`: define o contrato de persistência do módulo.
- `in-memory-match.repository.ts`: implementa persistência temporária em memória.
- `schedule-match.use-case.ts`: agenda partidas validando equipes existentes e impedindo time contra ele mesmo.
- `register-match-result.use-case.ts`: registra o placar e altera o status da partida para `FINISHED`.
- `list-matches.use-case.ts`: lista partidas e permite filtro por status.
- `match.controller.ts`: adapta requisições HTTP para casos de uso.
- `match.routes.ts`: registra endpoints Express do módulo.
- `matches.container.ts`: centraliza a composição das dependências do módulo.

### Regras de negócio implementadas

1. Uma partida precisa ter mandante e visitante existentes.
2. Uma equipe não pode jogar contra ela mesma.
3. Toda partida criada nasce com status `SCHEDULED`.
4. Resultado só pode ser registrado em partida existente.
5. Ao registrar resultado, a partida muda para status `FINISHED`.
6. A listagem de partidas permite filtro por status.
7. Entrada HTTP é validada com Zod antes de chegar aos casos de uso.

## Módulo Standings — Implementado na Etapa 05

O módulo Standings foi implementado como uma consulta calculada a partir de Teams e Matches.

A classificação não possui repositório próprio nesta etapa porque seus dados são derivados das partidas finalizadas. Essa decisão evita inconsistência e duplicação de dados, além de deixar claro que a tabela é uma projeção do estado atual do domínio.

```txt
standings
├── domain
│   └── standing-row.entity.ts
├── application
│   ├── dtos
│   └── use-cases
│       └── calculate-standings.use-case.ts
├── presentation
│   ├── standing.controller.ts
│   └── standing.routes.ts
└── standings.container.ts
```

### Responsabilidades

- `standing-row.entity.ts`: representa uma linha de classificação e concentra regras estatísticas como pontos, vitórias, empates, derrotas, gols e saldo.
- `standing-output.dto.ts`: define o contrato de saída entregue ao cliente HTTP.
- `calculate-standings.use-case.ts`: calcula a tabela usando equipes cadastradas e partidas com status `FINISHED`.
- `standing.controller.ts`: adapta a requisição HTTP para o caso de uso.
- `standing.routes.ts`: registra o endpoint Express do módulo.
- `standings.container.ts`: centraliza a composição das dependências do módulo.

### Regras de negócio implementadas

1. A classificação considera apenas partidas finalizadas.
2. Partidas agendadas não somam pontos nem estatísticas.
3. Vitória soma 3 pontos.
4. Empate soma 1 ponto.
5. Derrota soma 0 pontos.
6. Saldo de gols é calculado por `gols pró - gols contra`.
7. A tabela é ordenada por pontos, saldo de gols, gols pró e nome da equipe.
8. Equipes sem partidas finalizadas aparecem com estatísticas zeradas.

### Critérios de ordenação

```txt
1. Maior pontuação
2. Maior saldo de gols
3. Maior número de gols pró
4. Nome da equipe em ordem alfabética
```

## Módulo Seeds — Implementado na Etapa 06

O módulo Seeds foi implementado para facilitar testes manuais, demonstrações técnicas e apresentação do projeto em portfólio.

Como a persistência atual é em memória, a seed roda dentro do mesmo processo da API através de um endpoint HTTP de desenvolvimento. Assim, os dados criados ficam imediatamente disponíveis nos endpoints de Teams, Players, Matches e Standings.

```txt
seeds
├── application
│   ├── dtos
│   │   └── seed-output.dto.ts
│   └── use-cases
│       └── seed-champions-league.use-case.ts
├── data
│   └── champions-league.seed.ts
├── presentation
│   ├── seed.controller.ts
│   └── seed.routes.ts
└── seeds.container.ts
```

### Responsabilidades

- `champions-league.seed.ts`: concentra o dataset de desenvolvimento com equipes, jogadores e partidas.
- `seed-output.dto.ts`: define o contrato da resposta gerada pela seed.
- `seed-champions-league.use-case.ts`: orquestra a criação idempotente dos dados e preserva as regras de negócio.
- `seed.controller.ts`: valida se a operação não está rodando em produção e adapta HTTP para o caso de uso.
- `seed.routes.ts`: registra o endpoint Express de seed.
- `seeds.container.ts`: injeta os repositórios em memória já utilizados pelos módulos principais.

### Regras implementadas

1. A seed é idempotente e pode ser executada várias vezes sem duplicar dados.
2. Equipes são identificadas pelo slug.
3. Jogadores são evitados por número de camisa dentro da mesma equipe.
4. Partidas são evitadas por mandante, visitante, fase e rodada.
5. Partidas com placar no dataset são salvas como `FINISHED`.
6. Partidas sem placar no dataset são salvas como `SCHEDULED`.
7. O endpoint de seed é bloqueado em ambiente de produção.
8. A classificação passa a ser calculada automaticamente após a carga dos jogos finalizados.

### Endpoint

```http
POST /api/v1/seeds/champions-league
```

## Estratégia de Testes — Implementada na Etapa 07

A Etapa 07 fortalece a confiança técnica do projeto adicionando testes focados em domínio e aplicação, além dos testes de integração HTTP já existentes.

Essa abordagem segue a ideia de proteger primeiro o núcleo do sistema. As regras mais importantes são testadas sem depender de Express, servidor HTTP, middlewares ou banco de dados.

```txt
Pirâmide de testes do projeto

Domínio
├── Entidades
├── Value Objects
└── Regras puras de negócio

Aplicação
├── Use Cases
├── Regras de orquestração
└── Validação entre módulos usando contratos

Integração HTTP
├── Rotas Express
├── Controllers
├── Middlewares
└── Respostas padronizadas
```

### Arquivos de teste adicionados

```txt
tests/domain.rules.test.ts
tests/application.use-cases.test.ts
```

### Responsabilidade dos testes de domínio

- Validar `TeamSlug` sem passar por controller.
- Validar criação e atualização da entidade `Team`.
- Validar criação e atualização da entidade `Player`.
- Validar ciclo da entidade `Match`: `SCHEDULED` → `FINISHED`.
- Validar estatísticas da entidade `StandingRow`.

### Responsabilidade dos testes de casos de uso

- Garantir que `CreateTeamUseCase` bloqueie slug duplicado.
- Garantir que `CreatePlayerUseCase` valide equipe existente.
- Garantir que `CreatePlayerUseCase` bloqueie número de camisa duplicado.
- Garantir que `ScheduleMatchUseCase` impeça partida com a mesma equipe.
- Garantir que `RegisterMatchResultUseCase` finalize a partida.
- Garantir que `CalculateStandingsUseCase` use resultados finalizados para calcular a tabela.
- Garantir critérios de desempate da classificação.

### Scripts disponíveis

```bash
npm run test       # Todos os testes
npm run test:unit  # Testes de domínio e casos de uso
npm run test:http  # Testes de integração HTTP
npm run check      # Typecheck + testes + build
```

### Decisão arquitetural

Os testes de casos de uso usam repositórios em memória novos em cada cenário. Isso garante isolamento entre testes e comprova que os use cases dependem de contratos, não de detalhes externos de infraestrutura.


## Documentação da API — Implementada na Etapa 08

A Etapa 08 adiciona documentação profissional sem alterar o runtime da aplicação.

A decisão foi manter OpenAPI e Postman como artefatos estáticos versionados no repositório. Isso preserva a leveza da API, evita dependências desnecessárias em produção e ainda entrega um contrato claro para front-end, mobile, QA, recrutadores e revisão técnica.

```txt
docs
├── api-reference.md
├── openapi.yaml
└── postman
    ├── champions-league-api.postman_collection.json
    └── champions-league-api.postman_environment.json
```

### Responsabilidades

- `openapi.yaml`: descreve rotas, schemas, status codes, enums, payloads e responses no padrão OpenAPI 3.1.
- `api-reference.md`: fornece uma visão rápida e legível dos endpoints e exemplos principais.
- `champions-league-api.postman_collection.json`: permite testar a API com uma collection pronta.
- `champions-league-api.postman_environment.json`: concentra variáveis locais como `baseUrl`, `teamId`, `playerId` e `matchId`.

### Benefícios técnicos

1. Facilita integração com clientes front-end e mobile.
2. Ajuda QA a testar os principais fluxos manualmente.
3. Melhora a apresentação do projeto no GitHub.
4. Mostra preocupação com contratos de API e documentação profissional.
5. Mantém o runtime sem dependências extras de documentação.

### Decisão arquitetural

A API não serve Swagger UI automaticamente nesta etapa. O contrato OpenAPI é versionado no repositório e pode ser aberto em ferramentas externas como Swagger Editor, Swagger UI, Redoc, Postman ou extensões do VS Code.

Essa escolha é adequada para o momento atual porque o projeto ainda usa persistência em memória e está focado em portfólio, clareza arquitetural e evolução incremental.

## Módulo Auth — Implementado na Etapa 09

O módulo Auth foi implementado para proteger rotas administrativas sem acoplar segurança diretamente aos controllers de negócio.

As rotas de leitura continuam públicas, enquanto operações que alteram estado exigem um token Bearer válido no header `Authorization`.

```txt
auth
├── domain
│   ├── admin-user.entity.ts
│   ├── auth-token-payload.ts
│   └── auth-token.service.ts
├── application
│   ├── dtos
│   └── use-cases
│       └── login-admin.use-case.ts
├── infrastructure
│   └── services
│       └── hmac-jwt.service.ts
├── presentation
│   ├── schemas
│   ├── auth.controller.ts
│   └── auth.routes.ts
└── auth.container.ts
```

### Responsabilidades

- `admin-user.entity.ts`: representa o usuário administrativo de desenvolvimento.
- `auth-token-payload.ts`: define o formato interno do payload do token.
- `auth-token.service.ts`: define o contrato para geração e validação de tokens.
- `login-admin.use-case.ts`: valida credenciais e gera token administrativo.
- `hmac-jwt.service.ts`: assina e valida tokens usando HMAC SHA-256 com `node:crypto`.
- `auth.controller.ts`: adapta a requisição HTTP de login para o caso de uso.
- `auth.routes.ts`: registra o endpoint público de autenticação.
- `require-authentication.middleware.ts`: protege rotas administrativas antes de chegar aos controllers.
- `auth.container.ts`: centraliza a composição das dependências do módulo.

### Fluxo de autenticação

```txt
Cliente
↓
POST /api/v1/auth/login
↓
AuthController
↓
LoginAdminUseCase
↓
AuthTokenService
↓
Access Token
```

### Fluxo de rota protegida

```txt
Cliente com Authorization: Bearer token
↓
Express Route
↓
requireAuthentication middleware
↓
Controller
↓
Use Case
```

### Regras implementadas

1. Login administrativo é público.
2. Rotas de escrita exigem token Bearer.
3. Token ausente retorna `AUTH_MISSING_TOKEN`.
4. Token inválido retorna `AUTH_INVALID_TOKEN`.
5. Token expirado retorna `AUTH_TOKEN_EXPIRED`.
6. Credenciais inválidas retornam `AUTH_INVALID_CREDENTIALS`.
7. Senha e segredo JWT vêm de variáveis de ambiente.
8. Configurações inseguras são bloqueadas em `production`.
9. O payload do token não carrega senha nem dados sensíveis.
10. Controllers dos módulos de negócio continuam sem lógica de autenticação.

### Rotas protegidas

```txt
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

### Decisão arquitetural

A implementação do token foi feita com `node:crypto` para evitar nova dependência e manter o projeto didático. O serviço concreto fica na infraestrutura, enquanto a aplicação depende apenas do contrato `AuthTokenService`.

Em uma evolução com banco de dados, o módulo pode receber repositório de usuários, hash de senha persistido, refresh token e RBAC sem alterar os módulos Teams, Players, Matches e Standings.
