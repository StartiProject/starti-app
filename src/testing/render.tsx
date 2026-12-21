import { renderRouter } from 'expo-router/testing-library';
import AppLayout from '../app/(app)/_layout';
import Diagnostic from '../app/(app)/diagnostico';
import Start from '../app/(app)/inicio';
import Profile from '../app/(app)/perfil';
import RootLayout from '../app/_layout';
import Register from '../app/cadastro';
import Login from '../app/entrar';
import Welcome from '../app/index';
import Terms from '../app/termos';
import TermsUpdate from '../app/termos-atualizados';

/** Sobe o app inteiro (rotas reais, provedores reais) a partir de uma URL. Só a API é simulada. */
export function renderApp(initialUrl: string) {
  return renderRouter(
    {
      _layout: RootLayout,
      index: Welcome,
      entrar: Login,
      cadastro: Register,
      termos: Terms,
      'termos-atualizados': TermsUpdate,
      '(app)/_layout': AppLayout,
      '(app)/inicio': Start,
      '(app)/diagnostico': Diagnostic,
      '(app)/perfil': Profile,
    },
    { initialUrl },
  );
}
