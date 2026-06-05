/**
 * Design tokens do IFALTEI — extraídos do protótipo no Figma
 * (Controle de Faltas). Tema verde "Instituto Federal" sobre fundo creme.
 */

export const Colors = {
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
} as const;

export type ColorToken = keyof typeof Colors;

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
