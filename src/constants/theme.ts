/**
 * Design tokens do IFALTEI — extraídos do protótipo no Figma
 * (Controle de Faltas). Tema verde "Instituto Federal" sobre fundo creme.
 */

export const LightColors = {
  // Marca / primária
  primary: '#006b22',
  primaryBright: '#00872d',
  primaryDark: '#166534',
  primaryLogo: '#15803d',
  onPrimary: '#ffffff',
  primaryContainer: '#dcfce7',
  onPrimaryContainer: '#166534',

  // Superfícies / fundo (tons creme/papel)
  background: '#fbf9f1',
  surface: '#ffffff',
  surfaceVariant: '#f5f4eb',
  surfaceMuted: '#eae8e0',
  surfaceTrack: '#e4e3da',
  surfaceTint: '#f7fff1',

  // Texto
  text: '#1b1c17',
  textSecondary: '#3e4a3c',
  textMuted: '#78716c',

  // Bordas
  border: '#e4e3da',
  borderStrong: '#bdcab8',

  // Estados — perigo / crítico
  danger: '#e51b24',
  dangerStrong: '#bb0015',
  dangerContainer: '#ffdad6',
  onDangerContainer: '#93000e',

  // Estados — atenção / moderado
  warning: '#ffc312',
  warningStrong: '#f3b500',
  warningContainer: '#ffdf9c',
  onWarningContainer: '#785a00',
  warningText: '#6e5200',

  // Estados — sucesso / seguro
  success: '#006b22',
  successContainer: '#dcfce7',
  onSuccessContainer: '#14532d',
};

export const DarkColors: typeof LightColors = {
  // Marca / primária
  primary: '#4ade80',
  primaryBright: '#86efac',
  primaryDark: '#22c55e',
  primaryLogo: '#4ade80',
  onPrimary: '#022c22',
  primaryContainer: '#166534',
  onPrimaryContainer: '#dcfce7',

  // Superfícies / fundo
  background: '#121212',
  surface: '#1e1e1e',
  surfaceVariant: '#2a2a2a',
  surfaceMuted: '#383838',
  surfaceTrack: '#404040',
  surfaceTint: '#232323',

  // Texto
  text: '#fbf9f1',
  textSecondary: '#c8c5bc',
  textMuted: '#9a9891',

  // Bordas
  border: '#3f3f3f',
  borderStrong: '#5e5e5e',

  // Estados — perigo / crítico
  danger: '#ff8989',
  dangerStrong: '#ff5c5c',
  dangerContainer: '#93000e',
  onDangerContainer: '#ffdad6',

  // Estados — atenção / moderado
  warning: '#fde047',
  warningStrong: '#facc15',
  warningContainer: '#785a00',
  onWarningContainer: '#ffdf9c',
  warningText: '#fde047',

  // Estados — sucesso / seguro
  success: '#4ade80',
  successContainer: '#14532d',
  onSuccessContainer: '#dcfce7',
};

export const LilacColors: typeof LightColors = {
  ...LightColors,
  primary: '#c084fc',
  primaryBright: '#d8b4fe',
  primaryDark: '#a855f7',
  primaryLogo: '#a855f7',
  onPrimary: '#ffffff',
  primaryContainer: '#f3e8ff',
  onPrimaryContainer: '#581c87',
  surfaceTint: '#faf5ff',
};

export const BabyBlueColors: typeof LightColors = {
  ...LightColors,
  primary: '#38bdf8',
  primaryBright: '#7dd3fc',
  primaryDark: '#0ea5e9',
  primaryLogo: '#0ea5e9',
  onPrimary: '#ffffff',
  primaryContainer: '#e0f2fe',
  onPrimaryContainer: '#0c4a6e',
  surfaceTint: '#f0f9ff',
};

export type ThemeColors = typeof LightColors;
export type ColorToken = keyof ThemeColors;

/**
 * Famílias de fonte — nomes correspondem aos pacotes
 * @expo-google-fonts/inter e @expo-google-fonts/manrope.
 */
export const FontFamily = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  displayBold: 'Manrope_700Bold',
  displayExtra: 'Manrope_800ExtraBold',
} as const;

/**
 * Escala tipográfica observada no protótipo.
 * Manrope (display/títulos), Inter (corpo/UI).
 */
export const Typography = {
  display: { fontFamily: FontFamily.displayExtra, fontSize: 48, lineHeight: 50 },
  h1: { fontFamily: FontFamily.displayExtra, fontSize: 30, lineHeight: 36 },
  h2: { fontFamily: FontFamily.displayExtra, fontSize: 24, lineHeight: 30 },
  h3: { fontFamily: FontFamily.displayBold, fontSize: 20, lineHeight: 26 },
  title: { fontFamily: FontFamily.bold, fontSize: 18, lineHeight: 24 },
  bodyLarge: { fontFamily: FontFamily.regular, fontSize: 16, lineHeight: 24 },
  body: { fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 20 },
  label: { fontFamily: FontFamily.bold, fontSize: 14, lineHeight: 20 },
  eyebrow: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 1,
    textTransform: 'uppercase' as const,
  },
  caption: { fontFamily: FontFamily.medium, fontSize: 11, lineHeight: 16 },
  navLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 0.5,
  },
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const Radius = {
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  pill: 9999,
} as const;
