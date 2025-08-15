# Wydon Backend Services

This repository contains both the code of the backend services and the bot for the Wydon project.

## Prerequisites

-   Node.js LTS
-   pnpm
-   Docker
-   ngrok
-   (optional) just

## Ngrok

### Install Ngrok

```bash
npm i -g ngrok
```

### Setup Ngrok Auth Token

```bash
ngrok authtoken <your_personal_token>
```

### Run Ngrok

```bash
ngrok http --url=<your_personal_domain>.ngrok-free.app 8080
```

## Database

```bash
docker compose up
```

## Migrations

```bash
pnpm migrate
```

## Bot

### Install dependencies

```bash
pnpm install
```

### Run bot in dev mode

```bash
pnpm run dev:bot
```

### Build bot

```bash
pnpm build
```

### Start bot

```bash
pnpm run start:bot
```

## Server

### Install dependencies

```bash
pnpm install
```

### Run server in dev mode

```bash
pnpm run dev:server
```

### Build server

```bash
pnpm build
```

### Start server

```bash
pnpm run start:server
```

## Using JUST

```bash
just devserver
```

```bash
just devbot
```

# Flows

## User registration

```mermaid
sequenceDiagram
    Frontend->>+Backend: register
    Backend->>+Postgres: store
    Postgres->>-Backend: ok
    Backend-->>-Frontend: ok
```

## Fetch user

```mermaid
sequenceDiagram
    Frontend->>+Backend: getUser
    Backend->>+Redis: get(`user:${tgId}`)
    Redis->>-Backend: result
    alt Cache miss
        Backend->>+Postgres: get(`user:${tgId}`)
        Postgres->>-Backend: ok
        Backend->>+Redis: set(`user:${tgId}`)
        Redis->>-Backend: ok
    end
    Backend-->>-Frontend: user
```

### User object

```typescript
interface User {
  tgId: BigInt;
  gold: BigInt; // Gold is a value derived from the user's taps
  ...others, // TO BE DEFINED
}
```

## Tap

### Sequence diagram

```mermaid
sequenceDiagram
    Frontend->>+Backend: sendTapEvent (ws)
    Backend->>+Redis: getUserData
    alt Cache hit
        Redis->>-Backend: userData
    else Cache miss
        Backend->>+Postgres: getUserData
        Postgres->>-Backend: userData
        Backend->>+Redis: cacheUserData
        Redis->>-Backend: userData
    end
    Backend->>+Redis: incrGoldByUserId
    Redis->>-Backend: gold
    Backend->>+Backend: computeScore
    Backend-->>-Frontend: emitUpdateScoreEvent (ws)
```

### Tap event

```typescript
interface TapEvent {
    clicks: number
    autoClick: boolean
}
```

### Update score event

```typescript
interface UpdateScoreEvent {
    gold: number
    level: number
}
```

### Compute score function

```typescript
// Parameters
const GOLD_PER_LEVEL = 150
const LEVELS_FOR_MAX_DISCOUNT = 20
const MAX_DISCOUNT = 100
const DISCOUNT_STEP = Math.floor(MAX_DISCOUNT / LEVELS_FOR_MAX_DISCOUNT)

// The following function computes the user's level and the discount based on his gold and used discounts levels
function computeScore(gold: number, usedDiscounts: number): { level: number; discount: number } {
    // Calculate the current level
    const level = Math.floor(gold / GOLD_PER_LEVEL)

    // Calculate the levels "covered" by the used discounts
    const discountedLevels = usedDiscounts * LEVELS_FOR_MAX_DISCOUNT

    // Calculate what would be the level if the applied discounts reset the actual level
    const effectiveLevel = Math.max(level - discountedLevels, 0)

    // Calculate the accumulated discount (max 100%)
    const discount = Math.min(DISCOUNT_STEP * effectiveLevel, MAX_DISCOUNT)

    return { level, discount }
}
```

## Dumper

### Sequence diagram

```mermaid
sequenceDiagram
    Dumper->>+Redis: getUserData
    Redis->>-Dumper: userData
    Dumper->>+Redis: getGoldPerClickByUserId
    Redis->>-Dumper: goldPerClick
    Dumper->>+Dumper: mergeData
    Dumper->>+Postgres: store
    Postgres->>-Dumper: ok
```

npx prisma migrate dev --name add_new_field
npx prisma migrate deploy
npx prisma generate
