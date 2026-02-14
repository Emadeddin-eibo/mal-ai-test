import { colors, spacing, typography, borderRadius, ColorTokens } from './tokens';

export type Theme = {
  colors: ColorTokens;
  spacing: typeof spacing;
  typography: typeof typography;
  borderRadius: typeof borderRadius;
};

export const lightTheme: Theme = {
  colors: colors.light,
  spacing,
  typography,
  borderRadius,
};

export const darkTheme: Theme = {
  colors: colors.dark,
  spacing,
  typography,
  borderRadius,
};
