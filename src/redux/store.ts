import { configureStore } from "@reduxjs/toolkit";
import authenticationReducer from './reducer/Authentication/authentication-reducer';
import themeReducer from './reducer/Theme/theme-reducer';
import authReducer from "./slice/authSlice";

const store = configureStore({
  reducer: {
    theme: themeReducer,
    authentication: authenticationReducer,
    auth: authReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;