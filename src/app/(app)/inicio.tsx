import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { messageOf } from '../../api/problem';
import { useAuth } from '../../auth/AuthProvider';
import { Button } from '../../components/Button';
import { Loading } from '../../components/Loading';
import { Screen } from '../../components/Screen';
import { Body, ErrorText, Subtitle, Title } from '../../components/Text';
import { useDiagnosticStage } from '../../diagnostic/queries';
import type { Stage } from '../../diagnostic/rules';
import { colors, radius, space } from '../../theme/theme';

const NEXT: Record<Stage, { lead: string; action: string; path: '/diagnostico' | '/perfil' }> = {
  'not-started': {
    lead: 'O primeiro passo é o diagnóstico: algumas perguntas para entender o seu perfil e indicar as trilhas que combinam com você.',
    action: 'Fazer meu diagnóstico',
    path: '/diagnostico',
  },
  'in-progress': {
    lead: 'Você começou o diagnóstico. Continue de onde parou: as respostas estão salvas.',
    action: 'Continuar o diagnóstico',
    path: '/diagnostico',
  },
  completed: {
    lead: 'Seu diagnóstico está pronto. Veja o perfil e as dimensões em que você se destaca.',
    action: 'Ver meu perfil',
    path: '/perfil',
  },
};

/** Área logada. O próximo passo muda com o diagnóstico: começar, continuar ou ver o perfil (US-17). */
export default function Start() {
  const { user } = useAuth();
  const { isLoading, error, stage } = useDiagnosticStage();
  const firstName = user?.name.split(' ')[0] ?? '';

  return (
    <Screen>
      <Title>Olá, {firstName}!</Title>
      {isLoading ? (
        <Loading />
      ) : error ? (
        <ErrorText>{messageOf(error)}</ErrorText>
      ) : (
        <>
          <Body muted>{NEXT[stage].lead}</Body>
          <View style={styles.card}>
            <Subtitle>Próximo passo</Subtitle>
            <Button label={NEXT[stage].action} onPress={() => router.push(NEXT[stage].path)} />
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: space[4],
    padding: space[6],
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius,
  },
});
