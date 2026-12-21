import { useFonts } from 'expo-font';
import { useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { createSession } from '../core/auth/session';
import { SessionProvider } from '../core/auth/SessionProvider';
import { startiApi } from '../redux/api/startiApi';
import { createStore } from '../redux/store';
import RouterView from './RouterView';

/** Monta o app: a loja do Redux, a sessão e a fonte. `initialUrl` só é usado nos testes. */
const StarterView = ({ initialUrl }: { initialUrl?: string }) => {
  const [{ store, session }] = useState(() => {
    const created = createStore();
    return { store: created, session: createSession(created.dispatch) };
  });
  // Ao desmontar (nos testes, por exemplo), o cache para de contar o tempo de vida dos dados.
  useEffect(() => () => void store.dispatch(startiApi.util.resetApiState()), [store]);
  const [fontsLoaded, fontError] = useFonts({
    'Comfortaa-Regular': require('../../assets/font/Comfortaa-Regular.ttf'),
    'Comfortaa-Bold': require('../../assets/font/Comfortaa-Bold.ttf'),
  });

  if (!fontsLoaded && !fontError) return null;

  return (
    <Provider store={store}>
      <SessionProvider session={session}>
        <SafeAreaProvider>
          <RouterView initialUrl={initialUrl} />
        </SafeAreaProvider>
      </SessionProvider>
    </Provider>
  );
};

export default StarterView;
