# Referência da API — Champions League API

Este documento complementa o `README.md` com uma referência objetiva dos contratos HTTP disponíveis no projeto.

A documentação formal no padrão OpenAPI está em:

```txt
docs/openapi.yaml
```

A collection Postman está em:

```txt
docs/postman/champions-league-api.postman_collection.json
docs/postman/champions-league-api.postman_environment.json
```

## Base URL local

```txt
http://localhost:3333/api/v1
```

## Formato padrão de sucesso

```json
{
  "success": true,
  "data": {},
  "meta": {}
}
```

## Formato padrão de erro

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request payload.",
    "details": {}
  }
}
```

## Autenticação

Rotas que alteram dados exigem token Bearer no header `Authorization`.

### Login administrativo

```http
POST /api/v1/auth/login
Content-Type: application/json
```

```json
{
  "email": "admin@champions.local",
  "password": "admin123"
}
```

### Header para rotas protegidas

```http
Authorization: Bearer SEU_TOKEN_AQUI
```

### Erros de autenticação

| Código | Status | Quando acontece |
|---|---:|---|
| `AUTH_MISSING_TOKEN` | 401 | Header Authorization ausente. |
| `AUTH_INVALID_TOKEN` | 401 | Token malformado ou assinatura inválida. |
| `AUTH_TOKEN_EXPIRED` | 401 | Token expirado. |
| `AUTH_INVALID_CREDENTIALS` | 401 | Email ou senha inválidos. |

## Health

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/health` | Verifica se a API está ativa. |

## Teams

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/teams` | Lista equipes cadastradas. |
| GET | `/teams/:id` | Busca uma equipe por ID. |
| POST | `/teams` | Cria uma equipe. Protegido. |
| PUT | `/teams/:id` | Atualiza uma equipe. Protegido. |
| DELETE | `/teams/:id` | Remove uma equipe. Protegido. |

### Criar equipe

```http
POST /api/v1/teams
Authorization: Bearer SEU_TOKEN_AQUI
Content-Type: application/json
```

```json
{
  "name": "Real Madrid",
  "country": "Spain",
  "coach": "Xabi Alonso",
  "stadium": "Santiago Bernabéu",
  "foundedYear": 1902
}
```

## Players

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/players` | Lista jogadores cadastrados. |
| GET | `/players/:id` | Busca um jogador por ID. |
| GET | `/teams/:teamId/players` | Lista jogadores de uma equipe. |
| POST | `/players` | Cria um jogador. Protegido. |
| PUT | `/players/:id` | Atualiza um jogador. Protegido. |
| DELETE | `/players/:id` | Remove um jogador. Protegido. |

### Criar jogador

```http
POST /api/v1/players
Authorization: Bearer SEU_TOKEN_AQUI
Content-Type: application/json
```

```json
{
  "teamId": "uuid-da-equipe",
  "name": "Vinicius Junior",
  "position": "FORWARD",
  "shirtNumber": 7,
  "nationality": "Brazil",
  "birthDate": "2000-07-12"
}
```

### Posições aceitas

```txt
GOALKEEPER
DEFENDER
MIDFIELDER
FORWARD
```

## Matches

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/matches` | Lista partidas. |
| GET | `/matches?status=FINISHED` | Lista partidas filtradas por status. |
| GET | `/matches/:id` | Busca uma partida por ID. |
| POST | `/matches` | Agenda uma partida. Protegido. |
| PATCH | `/matches/:id/result` | Registra resultado da partida. Protegido. |
| DELETE | `/matches/:id` | Remove uma partida. Protegido. |

### Agendar partida

```http
POST /api/v1/matches
Authorization: Bearer SEU_TOKEN_AQUI
Content-Type: application/json
```

```json
{
  "homeTeamId": "uuid-equipe-mandante",
  "awayTeamId": "uuid-equipe-visitante",
  "stage": "LEAGUE_PHASE",
  "matchday": 1,
  "matchDate": "2026-09-17T19:00:00.000Z"
}
```

### Registrar resultado

```http
PATCH /api/v1/matches/:id/result
Authorization: Bearer SEU_TOKEN_AQUI
Content-Type: application/json
```

```json
{
  "homeScore": 3,
  "awayScore": 1
}
```

### Fases aceitas

```txt
LEAGUE_PHASE
ROUND_OF_16
QUARTER_FINAL
SEMI_FINAL
FINAL
```

### Status aceitos

```txt
SCHEDULED
LIVE
FINISHED
CANCELED
```

## Standings

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/standings` | Retorna a classificação calculada. |

A classificação considera apenas partidas com status `FINISHED`.

Critérios de ordenação:

```txt
1. Pontos
2. Saldo de gols
3. Gols pró
4. Nome da equipe
```

## Seeds

| Método | Endpoint | Descrição |
|---|---|---|
| POST | `/seeds/champions-league` | Carrega dados de demonstração em desenvolvimento. Protegido. |

O endpoint de seed é bloqueado em produção e foi criado para facilitar testes manuais e apresentação do projeto.

## Fluxo recomendado para demonstração

```txt
1. Rodar npm run dev
2. Executar POST /api/v1/auth/login
3. Copiar o accessToken
4. Usar Authorization: Bearer token nas rotas protegidas
5. Executar POST /api/v1/seeds/champions-league
6. Consultar GET /api/v1/teams
7. Consultar GET /api/v1/players
8. Consultar GET /api/v1/matches
9. Consultar GET /api/v1/standings
```
