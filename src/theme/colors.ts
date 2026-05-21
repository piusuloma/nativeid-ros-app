export const colors = {
  // Brand
  primary: '#0F6E56',
  primaryDark: '#0A5443',
  primaryLight: '#E6F2EE',

  // Semantic
  danger: '#A32D2D',
  dangerLight: '#FBE9E9',
  success: '#3B6D11',
  successLight: '#EAF3DF',
  warning: '#BA7517',
  warningLight: '#FBEFD9',

  // Neutrals
  ink: '#1B1D1A',
  textPrimary: '#1B1D1A',
  textSecondary: '#5F5E5A',
  textMuted: '#8E8C87',
  border: '#E5E3DE',
  borderStrong: '#CFCCC4',
  surface: '#FFFFFF',
  surfaceMuted: '#F7F5F0',
  surfaceSunken: '#F0EDE6',
  overlay: 'rgba(15, 110, 86, 0.06)',
  shadow: 'rgba(27, 29, 26, 0.08)',
} as const;

export type ColorToken = keyof typeof colors;
