# Guide 2: Mobile Foundation — Auth, Navigation, Theming, Settings

> **Milestone**: M1 — Core End-to-End Flow  
> **Estimated Time**: ~12 min  
> **Commit Message**: `feat: mobile foundation — auth, navigation, theming, settings screen`  
> **Depends On**: Guide 1 (API running, types defined)

---

## Goals

- Set up Expo project with TypeScript and required dependencies
- Implement **Expo Router** file-based navigation with auth/app layout groups
- Build **Zustand stores**: auth store, theme store (with persistence)
- Create **token-based theming** (light/dark) applied app-wide
- Implement **Login screen** calling backend API
- Implement **Settings screen** with theme toggle
- Configure **Axios instance** with base URL
- Pre-generate boilerplate: store skeletons, utility files, type re-exports
- Leave project in a working state: Login → navigate to Home (placeholder) with theme switching

---

## Pre-requisites

- Guide 1 completed: API server runs on `localhost:3000`
- Expo CLI available (`npx expo`)

---

## Decision Points (ASK BEFORE CODING)

> These must be answered before implementation begins.

1. **Styling approach**: Use `StyleSheet.create` with theme tokens passed via React Context, or adopt NativeWind (Tailwind for RN)? Recommendation: `StyleSheet.create` + Context for full control and no extra deps.
2. **Color palette**: The spec says "digital bank, modern, elegant, professional." Propose a palette:
   - **Light**: White background (`#FFFFFF`), dark text (`#1A1A2E`), primary accent blue (`#0066FF`), secondary gray (`#6B7280`), surface (`#F5F7FA`)
   - **Dark**: Dark background (`#0F0F1A`), light text (`#E5E7EB`), primary accent blue (`#3B82F6`), secondary gray (`#9CA3AF`), surface (`#1A1A2E`)
   - Acceptable, or provide your own colors?
3. **Navigation style**: Since no bottom bar — use a **stack navigator** with a header that includes a settings gear icon? Or a drawer? Recommendation: Simple stack with custom minimal header.
4. **Font**: Use system default font, or load a custom font like Inter? System default keeps it simple.

---

## Architecture Overview

```
apps/mobile/
├── app/                          # Expo Router (file-based routes)
│   ├── _layout.tsx               # Root layout (providers, theme)
│   ├── (auth)/                   # Auth group (unauthenticated)
│   │   ├── _layout.tsx           # Auth layout (no header)
│   │   └── login.tsx             # Login screen
│   └── (app)/                    # App group (authenticated)
│       ├── _layout.tsx           # App layout (stack + header)
│       ├── index.tsx             # Home screen (placeholder for Guide 3)
│       ├── onboarding/           # Onboarding screens (Guide 3)
│       │   └── _layout.tsx       # Onboarding stack layout
│       └── settings.tsx          # Settings screen
├── src/
│   ├── stores/
│   │   ├── auth.store.ts         # Auth state (Zustand)
│   │   ├── theme.store.ts        # Theme state (Zustand + persist)
│   │   ├── onboarding.store.ts   # Onboarding state (skeleton for Guide 3)
│   │   └── verification.store.ts # Verification state (skeleton for Guide 3)
│   ├── services/
│   │   ├── api.ts                # Axios instance + base config
│   │   └── auth.service.ts       # Login, refresh API calls
│   ├── theme/
│   │   ├── tokens.ts             # Color/spacing/typography tokens
│   │   ├── themes.ts             # Light + dark theme objects
│   │   └── ThemeProvider.tsx     # React Context for theme
│   ├── types/
│   │   └── index.ts              # Shared types (mirrored from API)
│   ├── utils/
│   │   └── storage.ts            # AsyncStorage helpers
│   └── components/
│       └── ui/                   # Shared UI components
│           ├── Button.tsx        # Themed button
│           ├── TextInput.tsx     # Themed text input
│           └── ScreenContainer.tsx # Safe area + themed background
├── app.json
├── package.json
└── tsconfig.json
```

---

## Step-by-Step Implementation

### Step 1: Initialize Expo Project

```bash
cd apps/mobile
npx create-expo-app . --template blank-typescript
# Or if scaffold exists from Guide 1, install deps manually
```

**Install dependencies:**
```bash
npx expo install expo-router expo-linking expo-constants expo-status-bar
npx expo install @react-native-async-storage/async-storage
npm install zustand axios react-hook-form
npm install --save-dev jest @testing-library/react-native @types/jest
```

**Update `app.json`** to enable Expo Router:
```json
{
  "expo": {
    "name": "eKYC Onboarding",
    "slug": "ekyc-onboarding",
    "scheme": "ekyc",
    "web": { "bundler": "metro" },
    "plugins": ["expo-router"]
  }
}
```

### Step 2: Define Shared Types

**`apps/mobile/src/types/index.ts`:**

Mirror the API types needed on mobile (without server-only fields like `password`):
```typescript
// Re-export types used on mobile side
export interface User {
  id: string;
  email: string;
  fullName: string;
}

export interface Session {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

export type AuthStatus = 'logged_out' | 'logging_in' | 'logged_in' | 'refreshing' | 'expired';

export type ThemeMode = 'light' | 'dark';

// Onboarding types (same as API)
export interface OnboardingProfile { ... }
export interface OnboardingDocument { ... }
export interface OnboardingAddress { ... }
export interface OnboardingConsents { ... }
export interface OnboardingDraft { ... }

export type VerificationStatusType = 'NOT_STARTED' | 'IN_PROGRESS' | 'APPROVED' | 'REJECTED' | 'MANUAL_REVIEW';
export interface VerificationStatus { ... }

// Submission state
export type SubmissionStatus = 'idle' | 'submitting' | 'success' | 'error';

// API error shape
export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: { fieldErrors?: Record<string, string> };
  };
}
```

### Step 3: Theme Tokens + Theme Provider

**`apps/mobile/src/theme/tokens.ts`:**

```typescript
export const colors = {
  light: {
    background: '#FFFFFF',
    surface: '#F5F7FA',
    text: '#1A1A2E',
    textSecondary: '#6B7280',
    primary: '#0066FF',
    primaryLight: '#E6F0FF',
    error: '#DC2626',
    success: '#16A34A',
    border: '#E5E7EB',
    card: '#FFFFFF',
  },
  dark: {
    background: '#0F0F1A',
    surface: '#1A1A2E',
    text: '#E5E7EB',
    textSecondary: '#9CA3AF',
    primary: '#3B82F6',
    primaryLight: '#1E3A5F',
    error: '#EF4444',
    success: '#22C55E',
    border: '#2D2D3F',
    card: '#1A1A2E',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const typography = {
  h1: { fontSize: 28, fontWeight: '700' as const },
  h2: { fontSize: 22, fontWeight: '600' as const },
  h3: { fontSize: 18, fontWeight: '600' as const },
  body: { fontSize: 16, fontWeight: '400' as const },
  caption: { fontSize: 14, fontWeight: '400' as const },
  small: { fontSize: 12, fontWeight: '400' as const },
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 9999,
};
```

**`apps/mobile/src/theme/themes.ts`:**
```typescript
export type Theme = {
  colors: typeof colors.light;
  spacing: typeof spacing;
  typography: typeof typography;
  borderRadius: typeof borderRadius;
};

export const lightTheme: Theme = { colors: colors.light, spacing, typography, borderRadius };
export const darkTheme: Theme = { colors: colors.dark, spacing, typography, borderRadius };
```

**`apps/mobile/src/theme/ThemeProvider.tsx`:**
```typescript
// React Context providing current Theme object
// Reads from theme store (Zustand)
// Exports useTheme() hook for consuming components
```

### Step 4: Zustand Stores

#### 4a. Theme Store (with AsyncStorage persistence)

**`apps/mobile/src/stores/theme.store.ts`:**

```typescript
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface ThemeState {
  mode: 'light' | 'dark';
  toggleTheme: () => void;
  setTheme: (mode: 'light' | 'dark') => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      mode: 'light',
      toggleTheme: () => set((s) => ({ mode: s.mode === 'light' ? 'dark' : 'light' })),
      setTheme: (mode) => set({ mode }),
    }),
    {
      name: 'theme-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
```

#### 4b. Auth Store

**`apps/mobile/src/stores/auth.store.ts`:**

```typescript
interface AuthState {
  status: AuthStatus;
  user: User | null;
  session: Session | null;

  // Actions
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setSession: (session: Session) => void;
  setStatus: (status: AuthStatus) => void;
  setExpired: () => void;
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  status: 'logged_out',
  user: null,
  session: null,

  login: async (email, password) => {
    set({ status: 'logging_in' });
    try {
      const response = await authService.login(email, password);
      set({
        status: 'logged_in',
        user: response.user,
        session: response.session,
      });
    } catch (error) {
      set({ status: 'logged_out' });
      throw error; // let UI handle
    }
  },

  logout: () => {
    set({ status: 'logged_out', user: null, session: null });
  },

  setSession: (session) => set({ session }),
  setStatus: (status) => set({ status }),
  setExpired: () => set({ status: 'expired', session: null }),
}));
```

#### 4c. Onboarding Store (Skeleton)

**`apps/mobile/src/stores/onboarding.store.ts`:**

```typescript
// Skeleton — full implementation in Guide 3
interface OnboardingState {
  draft: Partial<OnboardingDraft>;
  currentStep: number;
  submissionStatus: SubmissionStatus;

  updateDraft: (section: string, data: any) => void;
  setStep: (step: number) => void;
  submit: () => Promise<void>;
  reset: () => void;
}

// Persist middleware will be added for draft + currentStep
```

#### 4d. Verification Store (Skeleton)

**`apps/mobile/src/stores/verification.store.ts`:**

```typescript
// Skeleton — full implementation in Guide 3
interface VerificationState {
  status: VerificationStatus | null;
  isLoading: boolean;
  error: string | null;

  fetchStatus: () => Promise<void>;
}
```

### Step 5: Axios Instance

**`apps/mobile/src/services/api.ts`:**

```typescript
import axios from 'axios';

// Use your local IP for Expo Go on physical device, or localhost for simulator
const API_BASE_URL = 'http://localhost:3000';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Interceptor for adding auth token
api.interceptors.request.use((config) => {
  const session = useAuthStore.getState().session;
  if (session?.accessToken) {
    config.headers.Authorization = `Bearer ${session.accessToken}`;
  }
  return config;
});

// Response interceptor (basic — refresh-retry logic added in Guide 5)
```

**`apps/mobile/src/services/auth.service.ts`:**

```typescript
export const authService = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const { data } = await api.post('/v1/auth/login', { email, password });
    return data;
  },

  refresh: async (refreshToken: string): Promise<SessionResponse> => {
    const { data } = await api.post('/v1/auth/refresh', { refreshToken });
    return data.session;
  },

  getMe: async (): Promise<User> => {
    const { data } = await api.get('/v1/me');
    return data;
  },
};
```

### Step 6: Shared UI Components

**`apps/mobile/src/components/ui/ScreenContainer.tsx`:**
- SafeAreaView + themed background color
- Applies padding from spacing tokens
- StatusBar style based on theme

**`apps/mobile/src/components/ui/Button.tsx`:**
- Primary + secondary variants
- Loading state (ActivityIndicator)
- Disabled state
- Themed colors from context

**`apps/mobile/src/components/ui/TextInput.tsx`:**
- Themed border, background, text colors
- Error state display
- Label prop
- Integrates with React Hook Form via `Controller`

### Step 7: Expo Router Navigation

#### 7a. Root Layout

**`apps/mobile/app/_layout.tsx`:**
```typescript
export default function RootLayout() {
  // Wrap entire app in ThemeProvider
  // Check auth status → redirect to (auth) or (app) group
  return (
    <ThemeProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(app)" />
      </Stack>
    </ThemeProvider>
  );
}
```

#### 7b. Auth Group Layout

**`apps/mobile/app/(auth)/_layout.tsx`:**
```typescript
// Simple stack, no header, only login screen
export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
```

#### 7c. App Group Layout

**`apps/mobile/app/(app)/_layout.tsx`:**
```typescript
// Stack navigator with minimal custom header
// Header shows: back button (if not home), title, settings gear icon
export default function AppLayout() {
  const { status } = useAuthStore();

  // Route guard: redirect to login if not logged in
  if (status !== 'logged_in') {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.background },
        headerTintColor: theme.colors.text,
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: 'Home',
          headerRight: () => <SettingsButton />,
        }}
      />
      <Stack.Screen name="settings" options={{ title: 'Settings' }} />
      <Stack.Screen name="onboarding" options={{ headerShown: false }} />
    </Stack>
  );
}
```

### Step 8: Login Screen

**`apps/mobile/app/(auth)/login.tsx`:**

```typescript
export default function LoginScreen() {
  const { login, status } = useAuthStore();
  const { control, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data) => {
    try {
      await login(data.email, data.password);
      router.replace('/(app)');
    } catch (error) {
      // Show error toast/alert
    }
  };

  return (
    <ScreenContainer>
      {/* App logo / title */}
      {/* Email input */}
      {/* Password input */}
      {/* Login button with loading state */}
      {/* Error message display */}
    </ScreenContainer>
  );
}
```

**Design notes (digital bank style):**
- Clean white/dark background
- Centered form with generous spacing
- App name at top in primary color
- Subtle card container for inputs
- Large primary-colored login button
- No unnecessary decorations

### Step 9: Settings Screen

**`apps/mobile/app/(app)/settings.tsx`:**

```typescript
export default function SettingsScreen() {
  const { mode, toggleTheme } = useThemeStore();
  const { logout } = useAuthStore();
  const theme = useTheme();

  return (
    <ScreenContainer>
      {/* Theme section */}
      <SettingRow
        label="Dark Mode"
        right={<Switch value={mode === 'dark'} onValueChange={toggleTheme} />}
      />

      {/* Divider */}

      {/* Logout button */}
      <Button variant="secondary" onPress={logout} title="Log Out" />
    </ScreenContainer>
  );
}
```

**Design notes:**
- Simple list-style layout
- Theme row with switch
- Minimal, clean — no clutter
- Logout button at bottom (secondary/destructive style)

### Step 10: Home Screen (Placeholder)

**`apps/mobile/app/(app)/index.tsx`:**

```typescript
export default function HomeScreen() {
  const { user } = useAuthStore();
  const theme = useTheme();

  return (
    <ScreenContainer>
      <Text style={[theme.typography.h2, { color: theme.colors.text }]}>
        Welcome, {user?.fullName}
      </Text>

      {/* Verification status card — placeholder, implemented in Guide 3 */}
      <StatusCard status="NOT_STARTED" />

      {/* Start Onboarding button — placeholder, connected in Guide 3 */}
      <Button title="Start Verification" onPress={() => router.push('/(app)/onboarding')} />
    </ScreenContainer>
  );
}
```

### Step 11: AsyncStorage Helpers

**`apps/mobile/src/utils/storage.ts`:**

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

export const storage = {
  get: async <T>(key: string): Promise<T | null> => {
    const value = await AsyncStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  },
  set: async <T>(key: string, value: T): Promise<void> => {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  },
  remove: async (key: string): Promise<void> => {
    await AsyncStorage.removeItem(key);
  },
};
```

### Step 12: Verify & Run

```bash
# Start API (from Guide 1)
cd apps/api && npm run dev

# Start mobile
cd apps/mobile && npx expo start

# Verify:
# 1. App launches → Login screen shown
# 2. Enter jane.doe@example.com / password123 → navigates to Home
# 3. Home shows "Welcome, Jane Doe"
# 4. Tap settings gear → Settings screen
# 5. Toggle dark mode → theme changes app-wide
# 6. Kill & reopen → theme persists
# 7. Tap logout → returns to Login
```

---

## Files Created in This Guide

| File | Purpose |
|------|---------|
| `apps/mobile/package.json` | Dependencies |
| `apps/mobile/app.json` | Expo config |
| `apps/mobile/tsconfig.json` | TypeScript config |
| `apps/mobile/app/_layout.tsx` | Root layout + providers |
| `apps/mobile/app/(auth)/_layout.tsx` | Auth group layout |
| `apps/mobile/app/(auth)/login.tsx` | Login screen |
| `apps/mobile/app/(app)/_layout.tsx` | App group layout + route guard |
| `apps/mobile/app/(app)/index.tsx` | Home screen (placeholder) |
| `apps/mobile/app/(app)/settings.tsx` | Settings + theme toggle |
| `apps/mobile/app/(app)/onboarding/_layout.tsx` | Onboarding stack (shell) |
| `apps/mobile/src/stores/auth.store.ts` | Auth Zustand store |
| `apps/mobile/src/stores/theme.store.ts` | Theme Zustand store (persisted) |
| `apps/mobile/src/stores/onboarding.store.ts` | Onboarding store skeleton |
| `apps/mobile/src/stores/verification.store.ts` | Verification store skeleton |
| `apps/mobile/src/services/api.ts` | Axios instance |
| `apps/mobile/src/services/auth.service.ts` | Auth API calls |
| `apps/mobile/src/theme/tokens.ts` | Design tokens |
| `apps/mobile/src/theme/themes.ts` | Light + dark theme objects |
| `apps/mobile/src/theme/ThemeProvider.tsx` | Theme context provider |
| `apps/mobile/src/types/index.ts` | Mobile-side types |
| `apps/mobile/src/utils/storage.ts` | AsyncStorage helpers |
| `apps/mobile/src/components/ui/Button.tsx` | Themed button |
| `apps/mobile/src/components/ui/TextInput.tsx` | Themed text input |
| `apps/mobile/src/components/ui/ScreenContainer.tsx` | Screen wrapper |

---

## Tech Debt Introduced

| ID | Debt | Priority | Notes |
|----|------|----------|-------|
| TD-005 | No refresh-retry interceptor yet | Medium | Added in Guide 5 |
| TD-006 | Basic route guard (checks store only) | Medium | Full session validation in Guide 5 |
| TD-007 | No session persistence (SecureStore) | Low | User re-logs on restart; acceptable |
| TD-008 | Home screen placeholder (no real data) | Low | Completed in Guide 3 |
| TD-009 | Onboarding/verification stores are skeletons | Low | Implemented in Guide 3 |

---

## Completion Checklist

- [ ] Expo project initialized with TypeScript
- [ ] All dependencies installed (expo-router, zustand, axios, react-hook-form, async-storage)
- [ ] `app.json` configured for Expo Router
- [ ] File-based routing: `(auth)/login`, `(app)/index`, `(app)/settings`
- [ ] Root layout wraps app in ThemeProvider
- [ ] Auth store: `login`, `logout`, status tracking
- [ ] Theme store: `toggleTheme`, persisted to AsyncStorage
- [ ] Onboarding + verification stores: skeletons created
- [ ] Theme tokens defined (colors, spacing, typography, borderRadius)
- [ ] Light + dark themes work, switching is instant
- [ ] ThemeProvider + `useTheme()` hook working
- [ ] Axios instance configured with base URL + auth header interceptor
- [ ] Auth service: `login`, `refresh`, `getMe`
- [ ] Login screen: email + password form, calls API, navigates on success
- [ ] Settings screen: theme toggle switch, logout button
- [ ] Home screen: shows user name (placeholder status card)
- [ ] Route guard: unauthenticated → redirected to login
- [ ] Shared UI: Button, TextInput, ScreenContainer components
- [ ] App runs without crashes on login → home → settings → logout flow
- [ ] Theme persists across app restart
