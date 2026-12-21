import { useNavigation } from '@react-navigation/native';
import { messageOf } from '../../core/api/problem';
import { useSession } from '../../core/auth/SessionProvider';
import type { Stage } from '../../core/diagnostic/rules';
import { useDiagnosticStage } from '../../core/diagnostic/useDiagnosticStage';
import Button from '../../components/Button/Button';
import Card from '../../components/Card/Card';
import Loading from '../../components/Loading/Loading';
import Screen from '../../components/Screen/Screen';
import { Body, ErrorText, Subtitle, Title } from '../../components/Typography/Typography';
import { TabPageEnum } from '../../domain/enums/tab-page.enum';

const NEXT: Record<Stage, { lead: string; action: string }> = {
  'not-started': {
    lead: 'O primeiro passo é o diagnóstico: algumas perguntas para entender o seu perfil e indicar as trilhas que combinam com você.',
    action: 'Fazer meu diagnóstico',
  },
  'in-progress': {
    lead: 'Você começou o diagnóstico. Continue de onde parou: as respostas estão salvas.',
    action: 'Continuar o diagnóstico',
  },
  completed: {
    lead: 'Seu diagnóstico está pronto. Veja os seus níveis em cada tipo de atividade.',
    action: 'Ver meus níveis',
  },
};

/** Aba Início. O próximo passo muda com o diagnóstico: começar, continuar ou ver os níveis (US-17). */
export default function HomePage() {
  const navigation = useNavigation();
  const { user } = useSession();
  const { isLoading, error, stage } = useDiagnosticStage();
  const firstName = user?.name.split(' ')[0] ?? '';

  const goNext = () =>
    stage === 'completed'
      ? navigation.navigate('Abas', { screen: TabPageEnum.Levels })
      : navigation.navigate('Diagnostico');

  return (
    <Screen>
      <Title>Olá, {firstName}!</Title>
      {isLoading ? (
        <Loading />
      ) : error ? (
        <ErrorText>{messageOf(error)}</ErrorText>
      ) : (
        <Card>
          <Subtitle>Próximo passo</Subtitle>
          <Body muted>{NEXT[stage].lead}</Body>
          <Button label={NEXT[stage].action} onPress={goNext} />
        </Card>
      )}
    </Screen>
  );
}
