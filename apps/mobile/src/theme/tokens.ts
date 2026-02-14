export interface ColorTokens {
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  primary: string;
  primaryLight: string;
  error: string;
  success: string;
  border: string;
  card: string;
}

export const colors: { light: ColorTokens; dark: ColorTokens } = {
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
} as const;

export const typography = {
  h1: { fontSize: 28, fontWeight: '700' as const },
  h2: { fontSize: 22, fontWeight: '600' as const },
  h3: { fontSize: 18, fontWeight: '600' as const },
  body: { fontSize: 16, fontWeight: '400' as const },
  caption: { fontSize: 14, fontWeight: '400' as const },
  small: { fontSize: 12, fontWeight: '400' as const },
} as const;

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 9999,
} as const;
