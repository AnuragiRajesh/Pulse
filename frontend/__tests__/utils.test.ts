import { validateLogin, validateSignup } from '../src/utils/validation';
import { formatMonthYear, timeAgo } from '../src/utils/time';
import { avatarColor, initialOf } from '../src/utils/avatar';

describe('signup validation', () => {
  const good = { username: 'priya_01', email: 'priya@example.com', password: 'secret1', confirmPassword: 'secret1' };

  it('accepts valid input', () => {
    expect(validateSignup(good)).toEqual({});
  });

  it('rejects a short password and mismatched confirmation', () => {
    const errors = validateSignup({ ...good, password: '123', confirmPassword: '456' });
    expect(errors.password).toMatch(/6 characters/);
    expect(errors.confirmPassword).toBe('Passwords do not match');
  });

  it('rejects a bad email and username', () => {
    const errors = validateSignup({ ...good, username: 'a b', email: 'not-an-email' });
    expect(errors.username).toBeDefined();
    expect(errors.email).toBeDefined();
  });
});

describe('login validation', () => {
  it('requires an email and password', () => {
    expect(validateLogin({ email: '', password: '' })).toEqual({
      email: 'Email is required',
      password: 'Password is required',
    });
  });
});

describe('time helpers', () => {
  it('shows "now" for a fresh timestamp', () => {
    expect(timeAgo(new Date().toISOString())).toBe('now');
  });

  it('shows minutes and hours', () => {
    expect(timeAgo(new Date(Date.now() - 5 * 60 * 1000).toISOString())).toBe('5m');
    expect(timeAgo(new Date(Date.now() - 3 * 3600 * 1000).toISOString())).toBe('3h');
  });

  it('formats month and year', () => {
    expect(formatMonthYear('2026-01-15T10:00:00.000Z')).toMatch(/2026/);
  });
});

describe('avatar helpers', () => {
  it('uses the first letter and a stable color', () => {
    expect(initialOf('alice')).toBe('A');
    expect(avatarColor('alice')).toBe(avatarColor('alice'));
  });
});
