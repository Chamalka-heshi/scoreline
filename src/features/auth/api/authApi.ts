import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { API_CONFIG } from '../../../shared/config/api';
import { tokenStorage } from '../services/tokenStorage';
import type {
  AuthUser,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
} from '../types';

const toAuthUser = (u: AuthUser): AuthUser => ({
  id: u.id,
  username: u.username,
  email: u.email,
  firstName: u.firstName,
  lastName: u.lastName,
  image: u.image ?? null,
});

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({ baseUrl: API_CONFIG.dummyJsonBaseUrl }),
  endpoints: (build) => ({
    login: build.mutation<LoginResponse, LoginRequest>({
      query: (body) => ({
        url: 'auth/login',
        method: 'POST',
        body: { ...body, expiresInMins: API_CONFIG.tokenLifetimeMins },
      }),
      // Side effect lives in the API layer, not the screen:
      // persist the token to the secure store as soon as login succeeds.
      async onQueryStarted(_arg, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          await tokenStorage.save(data.accessToken);
        } catch {
          // Errors are surfaced to the UI through the mutation result.
        }
      },
    }),
    register: build.mutation<RegisterResponse, RegisterRequest>({
      query: (body) => ({ url: 'users/add', method: 'POST', body }),
    }),
    /** Validates a stored token on app start and returns the current user. */
    getMe: build.query<AuthUser, string>({
      query: (token) => ({
        url: 'auth/me',
        headers: { Authorization: `Bearer ${token}` },
      }),
      transformResponse: toAuthUser,
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation } = authApi;
export { toAuthUser };
