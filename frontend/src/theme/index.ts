import { Platform, TextStyle, ViewStyle } from 'react-native';
import { Colors } from './colors';

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 8, md: 12, card: 16, pill: 999 } as const;

// Inter is the brand font. The app falls back to the system font until the
// Inter .ttf files are dropped into android/app/src/main/assets/fonts and iOS Info.plist.
export const fontFamily = Platform.select({ ios: 'Inter', android: 'Inter', default: 'Inter' });

export const typography = {
  title: { fontSize: 24, fontWeight: '700', fontFamily } as TextStyle,
  heading: { fontSize: 18, fontWeight: '700', fontFamily } as TextStyle,
  body: { fontSize: 15, fontWeight: '400', fontFamily } as TextStyle,
  bodyStrong: { fontSize: 15, fontWeight: '600', fontFamily } as TextStyle,
  caption: { fontSize: 12, fontWeight: '500', fontFamily } as TextStyle,
  button: { fontSize: 15, fontWeight: '700', fontFamily } as TextStyle,
};

/** Soft card shadow that works on both platforms. */
export const cardShadow = (colors: Colors): ViewStyle =>
  Platform.select({
    ios: {
      shadowColor: colors.shadow,
      shadowOpacity: 0.08,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
    },
    default: { elevation: 2 },
  }) as ViewStyle;

export type Theme = {
  colors: Colors;
  isDark: boolean;
};

export { lightColors, darkColors } from './colors';
