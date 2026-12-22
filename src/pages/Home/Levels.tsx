import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { messageOf } from '../../core/api/problem';
import { diagnosticApi } from '../../core/diagnostic/diagnostic-api';
import { useDiagnosticStage } from '../../core/diagnostic/useDiagnosticStage';
import Badge from '../../components/Badge/Badge';
import Button from '../../components/Button/Button';
import Card from '../../components/Card/Card';
import Label from '../../components/Label/Label';
import Loading from '../../components/Loading/Loading';
import Score from '../../components/Score/Score';
import Screen from '../../components/Screen/Screen';
import { Body, ErrorText, Subtitle, Title } from '../../components/Typography/Typography';
import { startiApi } from '../../redux/api/startiApi';
import type { AppDispatch } from '../../redux/store';
import TrailsSection from './TrailsSection';

/**
 * Aba Níveis: as trilhas recomendadas e a escolha (US-23, US-24), acima do perfil de afinidades do diagnóstico
 * (US-17), com o valor de cada dimensão em texto.
 */
export default function LevelsPage() {
  const navigation = useNavigation();
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error, stage, profile } = useDiagnosticStage();
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  if (isLoading) {
    return (
      <Screen>
        <Loading />
      </Screen>
    );
  }
  if (error) {
    return (
      <Screen>
        <ErrorText>{messageOf(error)}</ErrorText>
      </Screen>
    );
  }

  const redo = async () => {
    setBusy(true);
    setActionError(null);
    try {
      const started = await diagnosticApi.start();
      dispatch(startiApi.util.upsertQueryData('currentDiagnostic', undefined, started));
      navigation.navigate('Diagnostico');
    } catch (e) {
      setActionError(messageOf(e));
    } finally {
      setBusy(false);
    }
  };

  if (!profile) {
    return (
      <Screen>
        <Title>Seus níveis</Title>
        <Card>
          <Body muted>Os seus níveis aparecem aqui depois que você concluir o diagnóstico.</Body>
          <Button
            label={stage === 'in-progress' ? 'Continuar o diagnóstico' : 'Fazer meu diagnóstico'}
            onPress={() => navigation.navigate('Diagnostico')}
          />
        </Card>
      </Screen>
    );
  }

  const strongest = profile.strongest
    .map((id) => profile.scores.find((s) => s.id === id))
    .filter((s) => s !== undefined);

  return (
    <Screen>
      <Title>Seus níveis</Title>
      <TrailsSection />

      <Subtitle>Suas afinidades</Subtitle>
      <Body muted>
        O quanto cada tipo de atividade combina com você hoje, de 0 a 100. Não é nota: é um retrato
        para escolher por onde começar.
      </Body>

      <Card>
        <Score list={profile.scores} />
      </Card>

      {strongest.length ? <Subtitle>Onde você se destaca</Subtitle> : null}
      {strongest.map((score) => (
        <Card key={score.id}>
          <Badge text={score.name} />
          <Body>{score.description}</Body>
        </Card>
      ))}

      {profile.context.length ? (
        <Card>
          <Subtitle>O seu momento</Subtitle>
          {profile.context.map((item) => (
            <Label key={item.label} size={15}>
              <Label size={15} bold>
                {item.label}:
              </Label>{' '}
              {item.value}
            </Label>
          ))}
        </Card>
      ) : null}

      {stage === 'in-progress' ? (
        <Button
          label="Continuar o novo diagnóstico"
          onPress={() => navigation.navigate('Diagnostico')}
        />
      ) : (
        <Button label="Refazer o diagnóstico" variant="secondary" onPress={redo} busy={busy} />
      )}
      {actionError ? <ErrorText>{actionError}</ErrorText> : null}
    </Screen>
  );
}
