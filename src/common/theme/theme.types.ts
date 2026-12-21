/**
 * Cores do app. `primary` é a cor das superfícies (cards, barras); `accent` é a dos botões e links.
 * Texto sobre fundo com contraste de pelo menos 4,5:1 (WCAG AA) nos dois temas.
 */
export interface AppTheme {
  mode: 'light' | 'dark';
  color: {
    primary: string;
    background: string;
    emphasis: string;
    font: string;
    muted: string;
    border: string;
    accent: string;
    accentText: string;
    danger: string;
    notice: string;
    levels: {
      background: string;
      progressBar: string;
    };
  };
}
