import { useContext } from 'react';
import { AuthContext, AuthContextValue } from '../context/AuthContext';

/** Access the current session. Throws when used outside AuthProvider. */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
