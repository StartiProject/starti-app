import { createSlice } from '@reduxjs/toolkit';

type ThemeMode = 'light' | 'dark';

/** Tema claro ou escuro. Guarda só o nome: o objeto de cores sai de `useThemeSelector`. */
const themeSlice = createSlice({
  name: 'theme',
  initialState: 'light' as ThemeMode,
  reducers: {
    toggled: (mode) => (mode === 'light' ? 'dark' : 'light'),
  },
});

export const { toggled: toggleTheme } = themeSlice.actions;
export default themeSlice.reducer;
