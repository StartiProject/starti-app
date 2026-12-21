import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ApiError, messageOf } from '../../api/problem';
import { Button } from '../../components/Button';
import { Loading } from '../../components/Loading';
import { RadioGroup } from '../../components/RadioGroup';
import { Screen } from '../../components/Screen';
import { Body, ErrorText, Subtitle, Title } from '../../components/Text';
import { diagnosticApi } from '../../diagnostic/diagnostic-api';
import {
  diagnosticKeys,
  useCurrentDiagnostic,
  useProfile,
  useQuestionnaire,
} from '../../diagnostic/queries';
import { SCALE, answersOf, firstIncompleteBlock, missingQuestions } from '../../diagnostic/rules';
import type { Answers, Diagnostic, Question } from '../../diagnostic/types';
import { colors, radius, space } from '../../theme/theme';

const scaleOptions = SCALE.map((value) => ({
  value,
  label: String(value),
  accessibilityLabel:
    value === 1 ? '1, discordo totalmente' : value === 5 ? '5, concordo totalmente' : String(value),
}));

/**
 * Diagnóstico bloco a bloco (US-16). Cada etapa é gravada ao avançar, então dá para parar e continuar depois,
 * até em outro aparelho. Se outro aparelho gravou antes (409), recarrega e avisa.
 */
export default function DiagnosticScreen() {
  const queryClient = useQueryClient();
  const questionnaire = useQuestionnaire();
  const current = useCurrentDiagnostic();
  const profile = useProfile();

  const [draft, setDraft] = useState<Answers | null>(null);
  const [blockIndex, setBlockIndex] = useState<number | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (questionnaire.isPending || current.isPending || profile.isPending) return <Loading />;
  const loadError = questionnaire.error ?? current.error ?? profile.error;
  if (loadError || !questionnaire.data) {
    return (
      <Screen>
        <ErrorText>{messageOf(loadError)}</ErrorText>
      </Screen>
    );
  }

  const { blocks, questionCount, estimatedMinutes } = questionnaire.data;
  const diagnostic = current.data;
  const answers = draft ?? diagnostic?.answers ?? {};
  // A etapa só muda por ação da pessoa: retomar usa o que está salvo na API, não o que está sendo respondido.
  const index = blockIndex ?? firstIncompleteBlock(blocks, diagnostic?.answers ?? {});

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        const fresh = await current.refetch();
        const freshAnswers = fresh.data?.answers ?? {};
        setDraft(freshAnswers);
        setBlockIndex(firstIncompleteBlock(blocks, freshAnswers));
        setConflict(true);
      } else {
        setError(messageOf(e));
      }
    } finally {
      setBusy(false);
    }
  };

  const begin = () =>
    run(async () => {
      const started = await diagnosticApi.start();
      queryClient.setQueryData(diagnosticKeys.current, started);
      setDraft(started.answers);
      setBlockIndex(firstIncompleteBlock(blocks, started.answers));
    });

  if (!diagnostic) {
    return (
      <Screen>
        <Title>Diagnóstico</Title>
        <Body>
          São {questionCount} perguntas rápidas, em {blocks.length} etapas, sobre o seu momento e o
          que você gosta de fazer. Leva uns {estimatedMinutes} minutos.
        </Body>
        <Body muted>• Não tem resposta certa: responda pensando em você hoje.</Body>
        <Body muted>
          • Cada etapa fica salva. Dá para parar e continuar depois, até em outro aparelho.
        </Body>
        {error ? <ErrorText>{error}</ErrorText> : null}
        <Button
          label={profile.data ? 'Refazer o diagnóstico' : 'Começar'}
          onPress={begin}
          busy={busy}
        />
      </Screen>
    );
  }

  const block = blocks[index];
  const missing = showErrors ? missingQuestions(block, answers) : [];
  const isLast = index === blocks.length - 1;

  const answer = (question: Question, value: string | number) => {
    setDraft({
      ...answers,
      [question.id]:
        question.type === 'scale'
          ? { optionId: null, scale: Number(value) }
          : { optionId: String(value), scale: null },
    });
  };

  const next = () => {
    if (missingQuestions(block, answers).length > 0) {
      setShowErrors(true);
      return;
    }
    return run(async () => {
      const saved: Diagnostic = await diagnosticApi.saveAnswers(
        diagnostic.id,
        diagnostic.version,
        answersOf(block, answers),
      );
      queryClient.setQueryData(diagnosticKeys.current, saved);
      setShowErrors(false);
      if (!isLast) {
        setBlockIndex(index + 1);
        return;
      }
      const result = await diagnosticApi.complete(saved.id, saved.version);
      queryClient.setQueryData(diagnosticKeys.profile, result);
      queryClient.setQueryData(diagnosticKeys.current, null);
      setDraft(null);
      setBlockIndex(null);
      router.replace('/perfil');
    });
  };

  return (
    <Screen>
      <Title>Diagnóstico</Title>
      {conflict ? (
        <View style={styles.notice} accessibilityRole="alert">
          <Body>
            Este diagnóstico foi alterado em outro aparelho ou aba. Carregamos as respostas mais
            recentes; confira e continue.
          </Body>
          <Button label="Entendi" variant="text" onPress={() => setConflict(false)} />
        </View>
      ) : null}

      <Body muted>
        Etapa {index + 1} de {blocks.length}
      </Body>
      <View
        style={styles.progress}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: blocks.length, now: index + 1 }}
      >
        <View style={[styles.progressFill, { width: `${((index + 1) / blocks.length) * 100}%` }]} />
      </View>

      <Subtitle>{block.title}</Subtitle>
      {block.description ? <Body muted>{block.description}</Body> : null}

      {block.questions.map((question) => {
        const given = answers[question.id];
        const invalid = missing.includes(question.id);
        return (
          <View key={question.id} style={[styles.question, invalid && styles.invalid]}>
            <Text style={styles.questionText}>{question.text}</Text>
            {question.type === 'scale' ? (
              <>
                <RadioGroup
                  label={question.text}
                  options={scaleOptions}
                  value={given?.scale ?? null}
                  onChange={(value) => answer(question, value)}
                  horizontal
                  invalid={invalid}
                />
                <View
                  style={styles.scaleEnds}
                  accessibilityElementsHidden
                  importantForAccessibility="no"
                >
                  <Text style={styles.scaleEnd}>Discordo totalmente</Text>
                  <Text style={[styles.scaleEnd, styles.scaleEndRight]}>Concordo totalmente</Text>
                </View>
              </>
            ) : (
              <RadioGroup
                label={question.text}
                options={question.options.map((o) => ({ value: o.id, label: o.text }))}
                value={given?.optionId ?? null}
                onChange={(value) => answer(question, value)}
                invalid={invalid}
              />
            )}
            {invalid ? <ErrorText>Escolha uma opção.</ErrorText> : null}
          </View>
        );
      })}

      {missing.length > 0 ? (
        <ErrorText>Responda todas as perguntas desta etapa para continuar.</ErrorText>
      ) : null}
      {error ? <ErrorText>{error}</ErrorText> : null}

      <View style={styles.actions}>
        {index > 0 ? (
          <Button
            label="Voltar"
            variant="text"
            onPress={() => {
              setShowErrors(false);
              setBlockIndex(index - 1);
            }}
          />
        ) : null}
        <View style={styles.spacer} />
        <Button
          label={isLast ? (busy ? 'Concluindo…' : 'Concluir') : 'Continuar'}
          onPress={() => void next()}
          busy={busy}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  notice: {
    gap: space[2],
    padding: space[4],
    backgroundColor: colors.notice,
    borderWidth: 1,
    borderColor: colors.noticeBorder,
    borderRadius: radius,
  },
  progress: { height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: 8, backgroundColor: colors.primary },
  question: {
    gap: space[3],
    padding: space[4],
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius,
  },
  invalid: { borderColor: colors.danger },
  questionText: { fontSize: 16, fontWeight: '600', lineHeight: 22, color: colors.text },
  scaleEnds: { flexDirection: 'row', justifyContent: 'space-between' },
  scaleEnd: { fontSize: 13, color: colors.muted, flex: 1 },
  scaleEndRight: { textAlign: 'right' },
  actions: { flexDirection: 'row', alignItems: 'center' },
  spacer: { flex: 1 },
});
