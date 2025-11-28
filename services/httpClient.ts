//
// HTTP klient pro volání backendu.
// - umí držet globální auth token (Bearer)
// - TODO: případně přidat refresh tokeny / retry logiku.

import { Platform } from 'react-native';

const API_BASE_URL =
  Platform.OS === 'android'
    ? 'http://192.168.0.103:8001/api'  // fyzický Android telefon → přístup na PC
    : 'http://127.0.0.1:8001/api';     // pro web/iOS simulátor

// Globální proměnná pro auth token (držíme jen v runtime).
let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

interface RequestOptions extends RequestInit {}

async function request<TResponse>(
  path: string,
  options: RequestOptions = {},
): Promise<TResponse> {
  const url = `${API_BASE_URL}${path}`;

const headers: Record<string, string> = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
  ...(options.headers as Record<string, string>),
};

  // Pokud máme token, přidáme Authorization hlavičku.
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const text = await res.text();
    console.error('API error', res.status, text);
    throw new Error(`API error ${res.status}: ${text}`);
  }

  return (await res.json()) as TResponse;
}

export const httpClient = {
  get:   <T>(path: string) => request<T>(path, { method: 'GET' }),
  post:  <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined }),
  put:   <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PUT', body: body ? JSON.stringify(body) : undefined }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
  delete:<T>(path: string) => request<T>(path, { method: 'DELETE' }),
};