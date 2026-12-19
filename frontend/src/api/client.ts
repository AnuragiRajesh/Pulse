import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import { API_BASE_URL } from '../config';
import { ApiEnvelope } from '../types';

/** Error thrown by API helpers with a message that is safe to show to the user. */
export class ApiClientError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
  }
}

// The token lives in memory for requests; AuthContext persists it to AsyncStorage.
let authToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

export function setAuthToken(token: string | null): void {
  authToken = token;
}

/** AuthContext registers a handler so an expired token logs the user out. */
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorized = handler;
}

export const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
});

// Attach the JWT to every request.
http.interceptors.request.use((config) => {
  if (authToken) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});

// Normalize errors and call the logout handler on 401.
http.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string }>) => {
    const status = error.response?.status ?? 0;
    const serverMessage = error.response?.data?.message;
    if (status === 401 && onUnauthorized) {
      onUnauthorized();
    }
    let message = serverMessage;
    if (!message) {
      if (error.code === 'ECONNABORTED') {
        message = 'The server took too long to respond. Please try again.';
      } else if (!error.response) {
        message = 'Cannot reach the server. Check your internet connection.';
      } else {
        message = 'Something went wrong. Please try again.';
      }
    }
    return Promise.reject(new ApiClientError(message, status));
  },
);

/** Unwrap the { success, data, message } envelope and return data. */
export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await http.request<ApiEnvelope<T>>(config);
  return response.data.data;
}

/** Human-friendly error message from any thrown value. */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return 'Something went wrong. Please try again.';
}
