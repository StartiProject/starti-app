import { Platform } from 'react-native';

/**
 * Na web publicada, o app chama `/api` no mesmo domínio: o nginx encaminha para a API (ADR 0003), sem CORS.
 * No dev web (`npm run web`, porta 8081) não há proxy: o app chama a API em :5080, que libera essa origem só em
 * Development. No celular não existe "mesmo domínio": a URL vem de `EXPO_PUBLIC_API_URL` no build.
 */
export const isNative = Platform.OS !== 'web';

const devApiUrl = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:5080';

export const apiBaseUrl = isNative
  ? devApiUrl
  : __DEV__ && process.env.NODE_ENV !== 'test'
    ? devApiUrl
    : '';

/** Com a API em outra origem (dev web), o cookie de renovação só vai junto com `include`. */
export const fetchCredentials: RequestCredentials = apiBaseUrl === '' ? 'same-origin' : 'include';
