# eKYC API

Express.js REST API for the eKYC Onboarding platform. Handles authentication, user management, onboarding workflows, and document verification.

## Tech Stack

- **Runtime**: Node.js + TypeScript
- **Framework**: Express.js
- **Validation**: Zod
- **Auth**: JWT (jsonwebtoken)
- **Logging**: Pino
- **Testing**: Jest + Supertest

## Prerequisites

- Node.js >= 18
- npm >= 9

## Install

```bash
cd apps/api
npm install
```

## Development

```bash
# From repo root
npm run api:dev

# Or from apps/api
npm run dev
```

The server starts on `http://localhost:3000` by default. Override with the `PORT` environment variable.

## Build

```bash
npm run build
```

Compiles TypeScript to `dist/` using `tsc`.

## Production

```bash
npm run build
npm start
```

Runs the compiled output from `dist/index.js`.

## Test

```bash
# From repo root
npm run api:test

# Or from apps/api
npm test
```

## API Routes

| Prefix                | Description           |
|-----------------------|-----------------------|
| `POST /v1/auth`       | Authentication (login, register, token refresh) |
| `GET  /v1/users`      | User management       |
| `POST /v1/onboarding` | Onboarding workflow   |
| `POST /v1/verification` | Document verification |

## Project Structure

```
src/
├── index.ts              # Entry point
├── app.ts                # Express app factory
├── middleware/            # Request pipeline (auth, logging, errors)
├── routes/               # Route handlers
├── services/             # Business logic
├── store/                # Data layer (in-memory)
├── types/                # TypeScript type definitions
├── utils/                # Helpers (errors, tokens, IDs, logger)
└── validation/           # Zod schemas
__tests__/                # Jest test suites
```

## Environment Variables

| Variable | Default | Description       |
|----------|---------|-------------------|
| `PORT`   | `3000`  | Server listen port |
