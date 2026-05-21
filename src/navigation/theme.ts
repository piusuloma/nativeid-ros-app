import { Theme } from '@react-navigation/native';
import { colors } from '../theme';

export const navTheme: Theme = {
  dark: false,
  colors: {
    primary: colors.primary,
    background: colors.surfaceMuted,
    card: colors.surface,
    text: colors.textPrimary,
    border: colors.border,
    notification: colors.danger,
  },
  fonts: {
    regular: { fontFamily: 'System', fontWeight: '400' },
    medium: { fontFamily: 'System', fontWeight: '500' },
    bold: { fontFamily: 'System', fontWeight: '700' },
    heavy: { fontFamily: 'System', fontWeight: '900' },
  },
};
