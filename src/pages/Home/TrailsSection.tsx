import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { messageOf } from '../../core/api/problem';
import { recommendationApi } from '../../core/recommendation/recommendation-api';
import type { RecommendedTrail } from '../../core/recommendation/types';
import { useRecommendation } from '../../core/recommendation/useRecommendation';
import Loading from '../../components/Loading/Loading';
import Notice from '../../components/Notice/Notice';
import TrailCard from '../../components/TrailCard/TrailCard';
import { Body, ErrorText, Subtitle } from '../../components/Typography/Typography';
import { startiApi } from '../../redux/api/startiApi';
import type { AppDispatch } from '../../redux/store';

export const CALCULATING = 'Calculando as suas trilhas…';
export const TIMED_OUT = 'As trilhas ainda estão sendo calculadas. Volte daqui a pouco.';

/**
 * "Trilhas para você" na aba Níveis (US-23 e US-24). Enquanto o Worker calcula, mostra a recomendação anterior,
 * sem a escolha: ela vale só para a recomendação pronta.
 */
export default function TrailsSection() {
  const dispatch = useDispatch<AppDispatch>();
  const { recommendation, isLoading, error, timedOut } = useRecommendation();
  const [choosing, setChoosing] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  if (isLoading) return <Loading />;
  if (error) return <ErrorText>{messageOf(error)}</ErrorText>;
  if (!recommendation) return null;

  const pending = recommendation.status === 'pending';
  const trails = (pending ? recommendation.previous?.trails : recommendation.trails) ?? [];

  const choose = async (trail: RecommendedTrail) => {
    setChoosing(trail.id);
    setActionError(null);
    try {
      await recommendationApi.choose(trail.id);
      dispatch(
        startiApi.util.updateQueryData('recommendation', undefined, (draft) => {
          if (!draft) return;
          draft.chosenTrailId = trail.id;
          draft.chosenTrailName = trail.name;
          draft.chosenTrailOutdated = false;
        }),
      );
    } catch (e) {
      setActionError(messageOf(e));
    } finally {
      setChoosing(null);
    }
  };

  return (
    <>
      <Subtitle>Trilhas para você</Subtitle>
      {pending ? (
        <>
          <Body muted>{timedOut ? TIMED_OUT : CALCULATING}</Body>
          {trails.length ? (
            <Body muted>Enquanto isso, estas são as trilhas do seu diagnóstico anterior.</Body>
          ) : null}
        </>
      ) : recommendation.balanced ? (
        <Body muted>
          O seu perfil está equilibrado: nenhuma trilha se destacou das outras. Esta é a que mais
          combina com você por enquanto.
        </Body>
      ) : (
        <Body muted>Da que mais combina com você para a que menos combina.</Body>
      )}
      {recommendation.chosenTrailOutdated ? (
        <Notice>
          <Body>
            Sua trilha atual
            {recommendation.chosenTrailName ? ` (${recommendation.chosenTrailName})` : ''} não está
            entre as novas recomendações. Você pode continuar nela ou seguir uma das novas.
          </Body>
        </Notice>
      ) : null}
      {trails.map((trail, index) => (
        <TrailCard
          key={trail.id}
          trail={trail}
          position={index + 1}
          chosen={trail.id === recommendation.chosenTrailId}
          onChoose={pending || choosing ? undefined : () => void choose(trail)}
          busy={choosing === trail.id}
        />
      ))}
      {actionError ? <ErrorText>{actionError}</ErrorText> : null}
    </>
  );
}
