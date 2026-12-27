import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api, refreshSession } from '../../lib/api';

// Access token lives only in memory; the refresh token is an httpOnly cookie.
export const restoreSession = createAsyncThunk('auth/restore', async () => {
  await refreshSession();
});

export const logout = createAsyncThunk('auth/logout', async () => {
  await api.post('/auth/logout').catch(() => {});
});

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, accessToken: null, status: 'loading' },
  reducers: {
    setCredentials(state, { payload }) {
      state.user = payload.user;
      state.accessToken = payload.accessToken;
      state.status = 'ready';
    },
    setUser(state, { payload }) {
      state.user = payload;
    },
    clearCredentials(state) {
      state.user = null;
      state.accessToken = null;
      state.status = 'ready';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.rejected, (state) => {
        state.status = 'ready';
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.accessToken = null;
      });
  },
});

export const { setCredentials, setUser, clearCredentials } = authSlice.actions;
export const selectUser = (s) => s.auth.user;
export const selectRole = (s) => s.auth.user?.role;
export const isStaffRole = (role) => ['ADMIN', 'RECEPTIONIST', 'PROVIDER'].includes(role);
export default authSlice.reducer;
