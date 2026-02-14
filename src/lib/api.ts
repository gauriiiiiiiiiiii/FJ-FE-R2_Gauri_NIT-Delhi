// ============================================================
// API Client — DummyJSON Auth + helpers
// ============================================================
import type { AuthResponse, LoginCredentials, User } from '@/types';

const BASE_URL = 'https://dummyjson.com';

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(error.message || 'API request failed');
  }

  return res.json();
}

// ---- Auth Endpoints ----

export const authAPI = {
  login: (credentials: LoginCredentials): Promise<AuthResponse> =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        username: credentials.username,
        password: credentials.password,
        expiresInMins: 60,
      }),
    }),

  getMe: (token: string): Promise<User> =>
    request<User>('/auth/me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),

  refreshTokens: (
    refreshToken: string
  ): Promise<{ accessToken: string; refreshToken: string }> =>
    request('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken, expiresInMins: 60 }),
    }),
};

// ---- Users Endpoints (for "register" simulation) ----

export const usersAPI = {
  getAll: (): Promise<{ users: User[] }> => request('/users'),
  getById: (id: number): Promise<User> => request(`/users/${id}`),
  search: (query: string): Promise<{ users: User[] }> =>
    request(`/users/search?q=${encodeURIComponent(query)}`),
  update: (id: number, data: Partial<User>): Promise<User> =>
    request(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};
