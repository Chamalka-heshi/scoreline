/**
 * Design tokens: the single source of truth for colours, spacing,
 * typography and sizing. Screens never hard-code these values.
 */

export const palette = {
  green500: '#16A34A',
  green600: '#15803D',
  green100: '#DCFCE7',
  red500: '#DC2626',
  red100: '#FEE2E2',
  amber500: '#F59E0B',
  slate950: '#0B1120',
  slate900: '#0F172A',
  slate800: '#1E293B',
  slate700: '#334155',
  slate500: '#64748B',
  slate400: '#94A3B8',
  slate200: '#E2E8F0',
  slate100: '#F1F5F9',
  slate50: '#F8FAFC',
  white: '#FFFFFF',
} as const;

/**
 * Brand surface used by the splash and welcome screens in both themes.
 * Deeper than `primary` so white body text passes WCAG AA (about 5:1).
 * Must match the native splash backgroundColor in app.json.
 */
export const brand = {
  background: palette.green600,
  onBackground: palette.white,
  onBackgroundMuted: 'rgba(255,255,255,0.85)',
} as const;

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryPressed: string;
  primarySoft: string;
  onPrimary: string;
  danger: string;
  dangerSoft: string;
  favourite: string;
}

export const lightColors: ThemeColors = {
  background: palette.slate50,
  surface: palette.white,
  surfaceAlt: palette.slate100,
  border: palette.slate200,
  text: palette.slate900,
  textMuted: palette.slate500,
  primary: palette.green500,
  primaryPressed: palette.green600,
  primarySoft: palette.green100,
  onPrimary: palette.white,
  danger: palette.red500,
  dangerSoft: palette.red100,
  favourite: palette.amber500,
};

export const darkColors: ThemeColors = {
  background: palette.slate950,
  surface: palette.slate900,
  surfaceAlt: palette.slate800,
  border: palette.slate700,
  text: palette.slate50,
  textMuted: palette.slate400,
  primary: palette.green500,
  primaryPressed: palette.green600,
  primarySoft: '#14532D',
  onPrimary: palette.white,
  danger: '#F87171',
  dangerSoft: '#450A0A',
  favourite: palette.amber500,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

/** Durations kept in one place so every animation shares the same rhythm. */
export const motion = {
  fast: 120,
  base: 220,
  slow: 380,
  toastDuration: 4000,
} as const;

export const radius = {
  sm: 6,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

/**
 * Plus Jakarta Sans, one family for the whole app (loaded in App.tsx).
 * Android ignores fontWeight for custom fonts, so every weight is its own family name:
 * use these instead of fontWeight anywhere text needs to be bolder.
 */
export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
} as const;

export const typography = {
  hero: { fontSize: 28, lineHeight: 34, fontFamily: fonts.extrabold, letterSpacing: -0.5 },
  title: { fontSize: 22, lineHeight: 28, fontFamily: fonts.bold, letterSpacing: -0.3 },
  heading: { fontSize: 17, lineHeight: 22, fontFamily: fonts.bold, letterSpacing: -0.2 },
  overline: { fontSize: 11, lineHeight: 14, fontFamily: fonts.bold, letterSpacing: 0.8, textTransform: 'uppercase' },
  body: { fontSize: 15, lineHeight: 22, fontFamily: fonts.regular },
  bodyBold: { fontSize: 15, lineHeight: 22, fontFamily: fonts.semibold },
  caption: { fontSize: 13, lineHeight: 18, fontFamily: fonts.medium },
} as const;

/** Minimum touch target (44pt iOS / 48dp Android): we use 48 everywhere. */
export const MIN_TOUCH = 48;

export const iconSize = {
  sm: 16,
  md: 20,
  lg: 24,
} as const;

export interface Theme {
  dark: boolean;
  colors: ThemeColors;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
}

export const lightTheme: Theme = { dark: false, colors: lightColors, spacing, radius, typography };
export const darkTheme: Theme = { dark: true, colors: darkColors, spacing, radius, typography };
