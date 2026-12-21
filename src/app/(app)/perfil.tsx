import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { messageOf } from '../../api/problem';
import { Button } from '../../components/Button';
import { Loading } from '../../components/Loading';
import { Screen } from '../../components/Screen';
import { Body, ErrorText, Subtitle, Title } from '../../components/Text';
import { diagnosticApi } from '../../diagnostic/diagnostic-api';
import { diagnosticKeys, useDiagnosticStage } from '../../diagnostic/queries';
import { colors, radius, space } from '../../theme/theme';

/** Perfil de afinidades (US-17): o valor de cada dimensão aparece em texto, não só na barra. */
export default function ProfileScreen() {
  const queryClient = useQueryClient();
  const { isLoading, error, stage, profile } = useDiagnosticStage();
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  if (isLoading) return <Loading />;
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
      queryClient.setQueryData(diagnosticKeys.current, await diagnosticApi.start());
      router.push('/diagnostico');
    } catch (e) {
      setActionError(messageOf(e));
    } finally {
      setBusy(false);
    }
  };

  if (!profile) {
    return (
      <Screen>
        <Title>Seu perfil</Title>
        <Body muted>O perfil aparece aqui depois que você concluir o diagnóstico.</Body>
        <Button
          label={stage === 'in-progress' ? 'Continuar o diagnóstico' : 'Fazer meu diagnóstico'}
          onPress={() => router.push('/diagnostico')}
        />
      </Screen>
    );
  }

  const strongest = profile.strongest
    .map((id) => profile.scores.find((s) => s.id === id))
    .filter((s) => s !== undefined);

  return (
    <Screen>
      <Title>Seu perfil</Title>
      <Body muted>
        O quanto cada tipo de atividade combina com você hoje, de 0 a 100. Não é nota: é um retrato
        para escolher por onde começar.
      </Body>

      <View style={styles.scores}>
        {profile.scores.map((score) => (
          <View
            key={score.id}
            style={styles.score}
            accessible
            accessibilityLabel={`${score.name}: ${score.score} de 100`}
          >
            <View style={styles.scoreHead}>
              <Text style={styles.name}>{score.name}</Text>
              <Text style={styles.value}>{score.score} de 100</Text>
            </View>
            <View style={styles.bar}>
              <View style={[styles.fill, { width: `${score.score}%` }]} />
            </View>
          </View>
        ))}
      </View>

      {strongest.length ? <Subtitle>Onde você se destaca</Subtitle> : null}
      {strongest.map((score) => (
        <View key={score.id} style={styles.card}>
          <Text style={styles.name}>{score.name}</Text>
          <Body>{score.description}</Body>
        </View>
      ))}

      {profile.context.length ? <Subtitle>O seu momento</Subtitle> : null}
      {profile.context.map((item) => (
        <View key={item.label} style={styles.context}>
          <Text style={styles.contextLabel}>{item.label}</Text>
          <Body>{item.value}</Body>
        </View>
      ))}

      {stage === 'in-progress' ? (
        <Button label="Continuar o novo diagnóstico" onPress={() => router.push('/diagnostico')} />
      ) : (
        <Button label="Refazer o diagnóstico" variant="secondary" onPress={redo} busy={busy} />
      )}
      {actionError ? <ErrorText>{actionError}</ErrorText> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  scores: { gap: space[4] },
  score: { gap: space[1] },
  scoreHead: { flexDirection: 'row', justifyContent: 'space-between' },
  name: { fontSize: 16, fontWeight: '600', color: colors.text },
  value: { fontSize: 16, color: colors.muted },
  bar: { height: 10, backgroundColor: colors.border, borderRadius: 5, overflow: 'hidden' },
  fill: { height: 10, backgroundColor: colors.primary },
  card: {
    gap: space[2],
    padding: space[4],
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius,
  },
  context: { gap: space[1] },
  contextLabel: { fontSize: 14, color: colors.muted },
});
