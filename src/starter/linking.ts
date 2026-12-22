import type { LinkingOptions } from '@react-navigation/native';
import { TabPageEnum } from '../domain/enums/tab-page.enum';
import type { RootStackParamList } from './navigation.types';

/**
 * Endereços das telas: na web viram a URL (`/entrar`, `/inicio`…), no celular, links `startti://`.
 * Quem abre um endereço da área logada sem sessão passa pelo login e volta para ele depois.
 */
export function linkingFor(initialUrl?: string): LinkingOptions<RootStackParamList> {
  return {
    prefixes: ['startti://'],
    ...(initialUrl ? { getInitialURL: async () => initialUrl } : {}),
    config: {
      screens: {
        Entrar: 'entrar',
        Cadastro: 'cadastro',
        Termos: 'termos',
        TermosAtualizados: 'termos-atualizados',
        Diagnostico: 'diagnostico',
        EsqueciSenha: 'esqueci-senha',
        RedefinirSenha: 'redefinir-senha',
        Abas: {
          path: '',
          screens: {
            [TabPageEnum.Home]: 'inicio',
            [TabPageEnum.Levels]: 'niveis',
            [TabPageEnum.Researchs]: 'pesquisas',
            [TabPageEnum.Chat]: 'chat',
            [TabPageEnum.Profile]: 'perfil',
          },
        },
      },
    },
  };
}
