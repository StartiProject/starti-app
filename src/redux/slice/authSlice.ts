import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { User } from '../../core/auth/types';

export type AuthStatus = 'restoring' | 'anonymous' | 'authenticated';

interface AuthState {
  status: AuthStatus;
  user: User | null;
}

const initialState: AuthState = { status: 'restoring', user: null };

/**
 * Quem está usando o app. Os tokens não ficam aqui: o de acesso vive só em memória e o de renovação no
 * armazenamento seguro do aparelho (ADR 0015). Quem muda este estado é a sessão (`core/auth/session`).
 */
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    signedIn: (state, action: PayloadAction<User>) => {
      state.status = 'authenticated';
      state.user = action.payload;
    },
    userUpdated: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
    },
    signedOut: (state) => {
      state.status = 'anonymous';
      state.user = null;
    },
  },
});

export const { signedIn, userUpdated, signedOut } = authSlice.actions;
export default authSlice.reducer;
