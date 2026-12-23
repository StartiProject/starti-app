import { useState } from 'react';
import { View } from 'react-native';
import { useDispatch } from 'react-redux';
import { useTheme } from 'styled-components/native';
import { ApiError, messageOf } from '../../core/api/problem';
import { diagnosticApi } from '../../core/diagnostic/diagnostic-api';
import {
  SCALE,
  answersOf,
  firstIncompleteBlock,
  missingQuestions,
} from '../../core/diagnostic/rules';
import type { Answers, Diagnostic, Question } from '../../core/diagnostic/types';
import Button from '../../components/Button/Button';
import Card from '../../components/Card/Card';
import Label from '../../components/Label/Label';
import LoadingScreen from '../../components/Loading/LoadingScreen';
import Notice from '../../components/Notice/Notice';
import ProgressBar from '../../components/ProgressBar/ProgressBar';
import RadioGroup from '../../components/RadioGroup/RadioGroup';
import Screen from '../../components/Screen/Screen';
import { Body, ErrorText, Subtitle, Title } from '../../components/Typography/Typography';
import { TabPageEnum } from '../../domain/enums/tab-page.enum';
import {
  startiApi,
  useCurrentDiagnosticQuery,
  useProfileQuery,
  useQuestionnaireQuery,
} from '../../redux/api/startiApi';
import type { AppDispatch } from '../../redux/store';
import type { RootScreenProps } from '../../starter/navigation.types';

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
export default function DiagnosticPage({ navigation }: RootScreenProps<'Diagnostico'>) {
  const theme = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const questionnaire = useQuestionnaireQuery();
  const current = useCurrentDiagnosticQuery(undefined, { refetchOnMountOrArgChange: true });
  const profile = useProfileQuery(undefined, { refetchOnMountOrArgChange: true });

  const [draft, setDraft] = useState<Answers | null>(null);
  const [blockIndex, setBlockIndex] = useState<number | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (questionnaire.isLoading || current.isLoading || profile.isLoading) return <LoadingScreen />;
  const loadError = questionnaire.error ?? current.error ?? profile.error;
  if (loadError || !questionnaire.data) {
    return (
      <Screen>
        <ErrorText>{messageOf(loadError)}</ErrorText>
      </Screen>
    );
  }

  const { blocks, questionCount, estimatedMinutes } = questionnaire.data;
  const diagnostic = current.data ?? null;
  const answers = draft ?? diagnostic?.answers ?? {};
  // A etapa só muda por ação da pessoa: retomar usa o que está salvo na API, não o que está sendo respondido.
  const index = blockIndex ?? firstIncompleteBlock(blocks, diagnostic?.answers ?? {});

  const setCurrent = (value: Diagnostic | null) =>
    dispatch(startiApi.util.upsertQueryData('currentDiagnostic', undefined, value));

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
      setCurrent(started);
      setDraft(started.answers);
      setBlockIndex(firstIncompleteBlock(blocks, started.answers));
    });

  if (!diagnostic) {
    return (
      <Screen>
        <Title>Diagnóstico</Title>
        <Card>
          <Body>
            São {questionCount} perguntas rápidas, em {blocks.length} etapas, sobre o seu momento e
            o que você gosta de fazer. Leva uns {estimatedMinutes} minutos.
          </Body>
          <Body muted>• Não tem resposta certa: responda pensando em você hoje.</Body>
          <Body muted>
            • Cada etapa fica salva. Dá para parar e continuar depois, até em outro aparelho.
          </Body>
        </Card>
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
      const saved = await diagnosticApi.saveAnswers(
        diagnostic.id,
        diagnostic.version,
        answersOf(block, answers),
      );
      setCurrent(saved);
      setShowErrors(false);
      if (!isLast) {
        setBlockIndex(index + 1);
        return;
      }
      const result = await diagnosticApi.complete(saved.id, saved.version);
      dispatch(startiApi.util.upsertQueryData('profile', undefined, result));
      dispatch(startiApi.util.invalidateTags(['Recommendation']));
      setCurrent(null);
      setDraft(null);
      setBlockIndex(null);
      navigation.navigate('Abas', { screen: TabPageEnum.Levels });
    });
  };

  return (
    <Screen>
      {conflict ? (
        <Notice>
          <Body>
            Este diagnóstico foi alterado em outro aparelho ou aba. Carregamos as respostas mais
            recentes; confira e continue.
          </Body>
          <Button label="Entendi" variant="text" onPress={() => setConflict(false)} />
        </Notice>
      ) : null}

      <View>
        <Body muted>
          Etapa {index + 1} de {blocks.length}
        </Body>
        <ProgressBar progress={((index + 1) / blocks.length) * 100} />
      </View>

      <Subtitle>{block.title}</Subtitle>
      {block.description ? <Body muted>{block.description}</Body> : null}

      {block.questions.map((question) => {
        const given = answers[question.id];
        const invalid = missing.includes(question.id);
        return (
          <Card key={question.id}>
            <Label size={16} bold>
              {question.text}
            </Label>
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
                  style={{ flexDirection: 'row', justifyContent: 'space-between' }}
                  accessibilityElementsHidden
                  importantForAccessibility="no"
                >
                  <Label size={12} color={theme.color.muted}>
                    Discordo totalmente
                  </Label>
                  <Label size={12} color={theme.color.muted} align="right">
                    Concordo totalmente
                  </Label>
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
          </Card>
        );
      })}

      {missing.length > 0 ? (
        <ErrorText>Responda todas as perguntas desta etapa para continuar.</ErrorText>
      ) : null}
      {error ? <ErrorText>{error}</ErrorText> : null}

      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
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
        <View style={{ flex: 1 }} />
        <Button label={isLast ? 'Concluir' : 'Continuar'} onPress={() => void next()} busy={busy} />
      </View>
    </Screen>
  );
}
