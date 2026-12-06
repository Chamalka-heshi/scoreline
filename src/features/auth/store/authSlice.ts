import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { authApi, toAuthUser } from '../api/authApi';
import { tokenStorage } from '../services/tokenStorage';
import type { AuthUser } from '../types';

export type AuthStatus = 'restoring' | 'signedOut' | 'signedIn';

export interface AuthState {
  status: AuthStatus;
  token: string | null;
  user: AuthUser | null;
}

const initialState: AuthState = {
  status: 'restoring',
  token: null,
  user: null,
};

/**
 * Runs once on launch: reads the token from the secure store and validates it
 * against DummyJSON /auth/me. An invalid/expired token is wiped.
 */
export const restoreSession = createAsyncThunk<{ token: string; user: AuthUser } | null>(
  'auth/restoreSession',
  async (_arg, { dispatch }) => {
    const token = await tokenStorage.get();
    if (!token) return null;

    const result = await dispatch(
      authApi.endpoints.getMe.initiate(token, { subscribe: false, forceRefetch: true }),
    );
    if (result.data) return { token, user: result.data };

    // Only wipe the token when the server rejected it; a network failure
    // should not destroy a still-valid session.
    const status = result.error && 'status' in result.error ? result.error.status : null;
    if (status === 401 || status === 403) await tokenStorage.clear();
    return null;
  },
);

/** Logout: wipe the secure token first, then reset in-memory state. */
export const logout = createAsyncThunk('auth/logout', async (_arg, { dispatch }) => {
  await tokenStorage.clear();
  dispatch(authApi.util.resetApiState());
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionCleared(state) {
      state.status = 'signedOut';
      state.token = null;
      state.user = null;
    },
    credentialsSet(state, action: PayloadAction<{ token: string; user: AuthUser }>) {
      state.status = 'signedIn';
      state.token = action.payload.token;
      state.user = action.payload.user;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        if (action.payload) {
          state.status = 'signedIn';
          state.token = action.payload.token;
          state.user = action.payload.user;
        } else {
          state.status = 'signedOut';
        }
      })
      .addCase(restoreSession.rejected, (state) => {
        state.status = 'signedOut';
      })
      .addCase(logout.fulfilled, () => ({ ...initialState, status: 'signedOut' }))
      .addMatcher(authApi.endpoints.login.matchFulfilled, (state, { payload }) => {
        state.status = 'signedIn';
        state.token = payload.accessToken;
        state.user = toAuthUser(payload);
      });
  },
});

export const { sessionCleared, credentialsSet } = authSlice.actions;
export default authSlice.reducer;
