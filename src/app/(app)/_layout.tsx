import { Redirect, Stack, router, usePathname } from 'expo-router';
import { useAuth } from '../../auth/AuthProvider';
import { Button } from '../../components/Button';
import { Loading } from '../../components/Loading';
import { colors } from '../../theme/theme';

/**
 * Área logada. Espera a sessão ser recuperada; sem sessão, vai para o login e volta depois; com termos
 * pendentes, só segue depois do novo aceite (US-13).
 */
export default function AppLayout() {
  const { status, user, logout } = useAuth();
  const pathname = usePathname();

  if (status === 'restoring') return <Loading />;
  if (status === 'anonymous') {
    return <Redirect href={{ pathname: '/entrar', params: { voltar: pathname } }} />;
  }
  if (user?.pendingTermsVersion) {
    return <Redirect href={{ pathname: '/termos-atualizados', params: { voltar: pathname } }} />;
  }

  const signOut = async () => {
    await logout();
    router.replace('/entrar');
  };

  return (
    <Stack
      screenOptions={{
        headerTitle: 'StartTI',
        headerTintColor: colors.primary,
        contentStyle: { backgroundColor: colors.background },
        headerRight: () => <Button label="Sair" variant="text" onPress={signOut} />,
      }}
    />
  );
}
