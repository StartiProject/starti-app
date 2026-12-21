import { configureStore } from '@reduxjs/toolkit';
import { startiApi } from './api/startiApi';
import authReducer from './slice/authSlice';
import themeReducer from './slice/themeSlice';

/** Uma loja nova por app (e por teste): nada de estado compartilhado entre execuções. */
export function createStore() {
  return configureStore({
    reducer: {
      theme: themeReducer,
      auth: authReducer,
      [startiApi.reducerPath]: startiApi.reducer,
    },
    middleware: (getDefault) => getDefault().concat(startiApi.middleware),
  });
}

export type AppStore = ReturnType<typeof createStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
