/**
 * Pulse palette. Every component reads colors from the theme, never hardcoded.
 */
export const lightColors = {
  primary: '#6D28D9',
  primaryDark: '#5B21B6',
  primarySoft: '#F3E8FF',
  accentLike: '#F43F70',
  secondary: '#0F9F8F',
  background: '#F7F4FC',
  surface: '#FFFFFF',
  border: '#E8E1F0',
  textPrimary: '#211B2C',
  textSecondary: '#746B80',
  disabled: '#D6D0DD',
  error: '#C6283D',
  inputBg: '#FCFAFF',
  onPrimary: '#FFFFFF',
  overlay: 'rgba(27, 16, 41, 0.5)',
  shadow: '#28183B',
  skeleton: '#EAE4F0',
};

export type Colors = typeof lightColors;

export const darkColors: Colors = {
  primary: '#7C3AED',
  primaryDark: '#6D28D9',
  primarySoft: '#332144',
  accentLike: '#FB7185',
  secondary: '#5EEAD4',
  background: '#15111D',
  surface: '#221B2B',
  border: '#3A3047',
  textPrimary: '#F7F2FC',
  textSecondary: '#B6A9C6',
  disabled: '#544A5D',
  error: '#FDA4AF',
  inputBg: '#191421',
  onPrimary: '#FFFFFF',
  overlay: 'rgba(9, 5, 14, 0.72)',
  shadow: '#000000',
  skeleton: '#30263A',
};
