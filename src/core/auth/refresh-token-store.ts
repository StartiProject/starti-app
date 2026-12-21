import * as SecureStore from 'expo-secure-store';
import { isNative } from '../../config';

const KEY = 'startti.refresh-token';

/**
 * Onde o token de renovação fica entre uma abertura e outra do app (ADR 0015). No celular, no armazenamento
 * seguro do sistema (Keychain ou Keystore). Na web, em lugar nenhum: ele vive no cookie HttpOnly da API.
 */
export const refreshTokenStore = {
  async read(): Promise<string | null> {
    return isNative ? SecureStore.getItemAsync(KEY) : null;
  },
  async save(token: string | undefined): Promise<void> {
    if (isNative && token) await SecureStore.setItemAsync(KEY, token);
  },
  async clear(): Promise<void> {
    if (isNative) await SecureStore.deleteItemAsync(KEY);
  },
};
