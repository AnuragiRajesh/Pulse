import { AuthPayload, User } from '../types';
import { request } from './client';

export const authApi = {
  signup: (input: { username: string; email: string; password: string }) =>
    request<AuthPayload>({ url: '/auth/signup', method: 'POST', data: input }),

  login: (input: { email: string; password: string }) =>
    request<AuthPayload>({ url: '/auth/login', method: 'POST', data: input }),

  me: () => request<{ user: User }>({ url: '/auth/me', method: 'GET' }),
};
