import { styled } from 'styled-components/native';
import Label from '../Label/Label';

const BadgeStyle = styled.View`
  align-self: flex-start;
  padding: 3px 8px;
  border-radius: 5px;
  background-color: ${(props) => props.theme.color.emphasis};
`;

/** Etiqueta amarela. O texto é escuro: branco sobre o amarelo não teria contraste. */
export default function Badge({ text }: { text: string }) {
  return (
    <BadgeStyle>
      <Label size={12} color="#000000" bold>
        {text}
      </Label>
    </BadgeStyle>
  );
}
