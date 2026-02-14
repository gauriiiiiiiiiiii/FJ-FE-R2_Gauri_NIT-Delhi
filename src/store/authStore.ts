// ============================================================
// Auth Store — Zustand
// ============================================================
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthState, LoginCredentials, User, AuthTokens } from '@/types';
import { authAPI } from '@/lib/api';

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      tokens: null,
      isLoading: false,
      isAuthenticated: false,

      login: async (credentials: LoginCredentials) => {
        set({ isLoading: true });
        try {
          const data = await authAPI.login(credentials);
          const { accessToken, refreshToken, ...user } = data;
          // Override display name to localised identity
          const localUser = { ...user, firstName: 'Gauri', lastName: 'Sharma' } as User;
          set({
            user: localUser,
            tokens: { accessToken, refreshToken } as AuthTokens,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      register: async (credentials: LoginCredentials & { email?: string }) => {
        // DummyJSON doesn't support registration, simulate with login
        set({ isLoading: true });
        try {
          // Use a known test account from dummyjson
          const data = await authAPI.login({
            username: credentials.username,
            password: credentials.password,
          });
          const { accessToken, refreshToken, ...user } = data;
          const localUser = { ...user, firstName: 'Gauri', lastName: 'Sharma' } as User;
          set({
            user: localUser,
            tokens: { accessToken, refreshToken } as AuthTokens,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: () => {
        set({
          user: null,
          tokens: null,
          isAuthenticated: false,
        });
      },

      updateProfile: (data: Partial<User>) => {
        const current = get().user;
        if (current) {
          set({ user: { ...current, ...data } });
        }
      },

      fetchUser: async () => {
        const tokens = get().tokens;
        if (!tokens?.accessToken) return;
        try {
          const user = await authAPI.getMe(tokens.accessToken);
          set({ user: { ...user, firstName: 'Gauri', lastName: 'Sharma' }, isAuthenticated: true });
        } catch {
          // Token expired, try refresh
          try {
            const newTokens = await authAPI.refreshTokens(tokens.refreshToken);
            set({ tokens: newTokens });
            const user = await authAPI.getMe(newTokens.accessToken);
            set({ user: { ...user, firstName: 'Gauri', lastName: 'Sharma' }, isAuthenticated: true });
          } catch {
            set({ user: null, tokens: null, isAuthenticated: false });
          }
        }
      },
    }),
    {
      name: 'rideshare-auth',
      partialize: (state) => ({
        user: state.user,
        tokens: state.tokens,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
