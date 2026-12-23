import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { TabPageEnum } from '../domain/enums/tab-page.enum';

export type TabParamList = {
  [TabPageEnum.Levels]: undefined;
  [TabPageEnum.Researchs]: undefined;
  [TabPageEnum.Home]: undefined;
  [TabPageEnum.Chat]: undefined;
  [TabPageEnum.Profile]: undefined;
};

export type RootStackParamList = {
  Entrar: undefined;
  Cadastro: undefined;
  Termos: undefined;
  TermosAtualizados: undefined;
  Abas: NavigatorScreenParams<TabParamList> | undefined;
  Diagnostico: undefined;
  EsqueciSenha: undefined;
  /** O token vem do link do e-mail (`/redefinir-senha?token=…`). */
  RedefinirSenha: { token?: string } | undefined;
};

export type RootScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  T
>;

declare global {
  namespace ReactNavigation {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface RootParamList extends RootStackParamList {}
  }
}
