import { View } from 'react-native';
import { styled, useTheme } from 'styled-components/native';
import { radius, space, text } from '../../common/theme/tokens';
import type { RecommendedTrail } from '../../core/recommendation/types';
import Button from '../Button/Button';
import Label from '../Label/Label';

const CardStyle = styled(View)<{ chosen: boolean }>`
  gap: ${space.md}px;
  padding: ${space.lg}px;
  border-radius: ${radius.md}px;
  border-width: ${(props) => (props.chosen ? 2 : 1)}px;
  border-color: ${(props) => (props.chosen ? props.theme.color.accent : props.theme.color.border)};
  background-color: ${(props) => props.theme.color.primary};
`;

const Row = styled(View)`
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  gap: ${space.sm}px;
`;

const Chip = styled(View)`
  padding: ${space.xs}px ${space.md}px;
  border-radius: ${radius.pill}px;
  border-width: 1px;
  border-color: ${(props) => props.theme.color.border};
  background-color: ${(props) => props.theme.color.background};
`;

const Chosen = styled(View)`
  align-self: flex-start;
  padding: ${space.xs}px ${space.md}px;
  border-radius: ${radius.pill}px;
  background-color: ${(props) => props.theme.color.accent};
`;

interface ITrailCardProps {
  trail: RecommendedTrail;
  /** Posição na recomendação, a partir de 1. */
  position: number;
  chosen: boolean;
  /** Sem esta função, o card só mostra a trilha (a anterior, enquanto a nova é calculada). */
  onChoose?(): void;
  busy?: boolean;
}

/**
 * Uma trilha recomendada (US-23) com a escolha (US-24). Piloto do padrão visual novo: usa só os tokens de
 * `common/theme/tokens`.
 */
export default function TrailCard({ trail, position, chosen, onChoose, busy }: ITrailCardProps) {
  const theme = useTheme();
  return (
    <CardStyle chosen={chosen} accessibilityLabel={`Trilha ${position}: ${trail.name}`}>
      <Row>
        <Label size={text.caption} color={theme.color.muted} bold>
          {`${position}º · afinidade ${trail.affinity} de 100`}
        </Label>
      </Row>
      <Label accessibilityRole="header" size={text.title} bold>
        {trail.name}
      </Label>
      <Label size={text.body}>{trail.description}</Label>
      {trail.reasons.length ? (
        <View style={{ gap: space.sm }}>
          <Label size={text.caption} color={theme.color.muted}>
            Combina com você por causa de:
          </Label>
          <Row>
            {trail.reasons.map((reason) => (
              <Chip key={reason.dimensionId}>
                <Label size={text.caption}>{`${reason.name} · ${reason.score}`}</Label>
              </Chip>
            ))}
          </Row>
        </View>
      ) : null}
      {chosen ? (
        <Chosen>
          <Label size={text.caption} color={theme.color.accentText} bold>
            Sua trilha atual
          </Label>
        </Chosen>
      ) : onChoose ? (
        <Button label="Seguir esta trilha" variant="secondary" onPress={onChoose} busy={busy} />
      ) : null}
    </CardStyle>
  );
}
