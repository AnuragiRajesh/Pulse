import { Colors } from '../theme/colors';

// Avatar hues that look good on both light and dark surfaces.
const AVATAR_PALETTE = ['#4F46E5', '#0D9488', '#DB2777', '#EA580C', '#7C3AED', '#2563EB', '#059669', '#B45309'];

/** First letter of the username, upper-cased. */
export function initialOf(username: string): string {
  return (username || '?').trim().charAt(0).toUpperCase() || '?';
}

/** Stable avatar color for a username (same user always gets the same color). */
export function avatarColor(username: string): string {
  let hash = 0;
  for (let i = 0; i < username.length; i += 1) {
    hash = (hash * 31 + username.charCodeAt(i)) % 100000;
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}

/** Text color that sits on an avatar circle. */
export function avatarTextColor(colors: Colors): string {
  return colors.onPrimary;
}
