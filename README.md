# eKYC Onboarding Platform

A full-stack eKYC (electronic Know Your Customer) onboarding platform consisting of a REST API backend and a React Native mobile app.

## Architecture

```
ekyc-onboarding/
├── apps/
│   ├── api/       # Express.js REST API (TypeScript)
│   └── mobile/    # React Native + Expo mobile app
└── package.json   # Root scripts
```

## Prerequisites

- Node.js >= 18
- npm >= 9
- For mobile development: Xcode (iOS) or Android Studio (Android), or Expo Go on a physical device

## Quick Start

### 1. Install dependencies

```bash
# API
cd apps/api && npm install

# Mobile
cd apps/mobile && npm install
```

### 2. Start the API

```bash
npm run api:dev
```

Runs on `http://localhost:3000`.

### 3. Start the Mobile App

```bash
npm run mobile:start
```

Opens the Expo dev server — press **i** for iOS or **a** for Android.

## Scripts (root)

| Script            | Description                     |
|-------------------|---------------------------------|
| `npm run api:dev` | Start API in development mode   |
| `npm run api:test`| Run API tests                   |
| `npm run mobile:start` | Start Expo dev server      |

## Build

### API

```bash
cd apps/api
npm run build    # Compiles to dist/
npm start        # Runs production build
```

### Mobile

```bash
cd apps/mobile
eas build --platform ios      # iOS build via EAS
eas build --platform android  # Android build via EAS
```

## Test

```bash
npm run api:test       # API tests (Jest + Supertest)
cd apps/mobile && npm test  # Mobile tests (Jest + RNTL)
```

## Documentation

- [API README](apps/api/README.md) — API setup, routes, and structure
- [Mobile README](apps/mobile/README.md) — Mobile app setup, screens, and structure
