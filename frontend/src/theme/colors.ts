/**
 * Pulse palette. Every component reads colors from the theme, never hardcoded.
 */
export const lightColors = {
  primary: '#4F46E5',
  primaryDark: '#4338CA',
  primarySoft: '#EEF2FF',
  accentLike: '#F43F5E',
  secondary: '#14B8A6',
  background: '#F5F6FA',
  surface: '#FFFFFF',
  border: '#E5E7EB',
  textPrimary: '#111827',
  textSecondary: '#6B7280',
  disabled: '#D1D5DB',
  error: '#EF4444',
  inputBg: '#F9FAFB',
  onPrimary: '#FFFFFF',
  overlay: 'rgba(15, 23, 42, 0.45)',
  shadow: '#0F172A',
  skeleton: '#E9EBF0',
};

export type Colors = typeof lightColors;

export const darkColors: Colors = {
  primary: '#818CF8',
  primaryDark: '#6366F1',
  primarySoft: '#1E1B4B',
  accentLike: '#FB7185',
  secondary: '#2DD4BF',
  background: '#0F172A',
  surface: '#1E293B',
  border: '#334155',
  textPrimary: '#F1F5F9',
  textSecondary: '#94A3B8',
  disabled: '#475569',
  error: '#F87171',
  inputBg: '#0B1220',
  onPrimary: '#FFFFFF',
  overlay: 'rgba(2, 6, 23, 0.65)',
  shadow: '#000000',
  skeleton: '#273449',
};
