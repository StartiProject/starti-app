import { Redirect, router } from 'expo-router';
import { useAuth } from '../auth/AuthProvider';
import { Button } from '../components/Button';
import { Loading } from '../components/Loading';
import { Screen } from '../components/Screen';
import { Body, Title } from '../components/Text';

/** Boas-vindas. Quem já tem sessão vai direto para a área logada. */
export default function Welcome() {
  const { status } = useAuth();
  if (status === 'restoring') return <Loading />;
  if (status === 'authenticated') return <Redirect href="/inicio" />;

  return (
    <Screen>
      <Title>Comece a sua carreira em tecnologia com um plano</Title>
      <Body muted>
        O StartTI descobre o seu perfil, indica de 1 a 3 trilhas possíveis e acompanha você num
        plano prático de 30 dias.
      </Body>
      <Button label="Criar minha conta" onPress={() => router.push('/cadastro')} />
      <Button label="Já tenho conta" variant="secondary" onPress={() => router.push('/entrar')} />
    </Screen>
  );
}
