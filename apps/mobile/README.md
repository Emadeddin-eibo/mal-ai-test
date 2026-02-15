# eKYC Mobile

React Native (Expo) mobile app for the eKYC Onboarding platform. Provides user authentication, multi-step onboarding, and document verification flows.

## Tech Stack

- **Framework**: React Native 0.76 + Expo SDK 52
- **Navigation**: Expo Router (file-based)
- **State Management**: Zustand
- **Forms**: React Hook Form
- **HTTP Client**: Axios
- **Testing**: Jest + React Native Testing Library

## Prerequisites

- Node.js >= 18
- npm >= 9
- iOS: Xcode (for simulator) or Expo Go on a physical device
- Android: Android Studio (for emulator) or Expo Go on a physical device

## Install

```bash
cd apps/mobile
npm install
```

## Development

```bash
# From repo root
npm run mobile:start

# Or from apps/mobile
npm start
```

This launches the Expo dev server. From there:

- Press **i** to open in iOS Simulator
- Press **a** to open in Android Emulator
- Scan the QR code with Expo Go on a physical device

### Platform-specific

```bash
npm run ios       # Launch iOS simulator directly
npm run android   # Launch Android emulator directly
```

## Build

Expo handles builds via EAS (Expo Application Services):

```bash
# Install EAS CLI (once)
npm install -g eas-cli

# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android
```

For local development builds, use `expo prebuild` followed by native tooling.

## Test

```bash
npm test
```

## Project Structure

```
app/                       # Expo Router file-based routes
├── _layout.tsx            # Root layout
├── index.tsx              # Entry redirect
├── (auth)/                # Auth screens (login)
└── (app)/                 # Authenticated screens
    ├── index.tsx           # Home
    ├── settings.tsx        # Settings
    └── onboarding/         # Multi-step onboarding flow
src/
├── components/            # Reusable UI components
│   ├── ui/                # Primitives (Button, TextInput, ScreenContainer)
│   ├── home/              # Home screen components
│   └── onboarding/        # Onboarding step components
├── constants/             # App constants
├── hooks/                 # Custom hooks (polling, session, errors)
├── services/              # API service layer
├── stores/                # Zustand stores (auth, onboarding, theme, verification)
├── theme/                 # Theme provider, tokens, theme definitions
├── types/                 # TypeScript type definitions
└── utils/                 # Utilities (session, storage)
__tests__/                 # Jest test suites
```

## Configuration

- App config: `app.json`
- TypeScript: `tsconfig.json`
- Metro bundler: `metro.config.js`
- Bundle ID (iOS): `com.ekyc.onboarding`
- Package (Android): `com.ekyc.onboarding`
