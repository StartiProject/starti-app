import type { ReactNode } from 'react';
import type { TextProps } from 'react-native';
import { styled } from 'styled-components/native';

interface ILabelStyleProps {
  size?: number;
  color?: string;
  align?: 'center' | 'left' | 'right';
  bold?: boolean;
}

interface ILabelProps extends ILabelStyleProps, Omit<TextProps, 'children'> {
  children?: ReactNode;
}

const LabelStyle = styled.Text<ILabelStyleProps>`
  font-family: ${(props) => (props.bold ? 'Comfortaa-Bold' : 'Comfortaa-Regular')};
  font-size: ${(props) => (props.size || 10) + 'px'};
  line-height: ${(props) => Math.round((props.size || 10) * 1.45) + 'px'};
  text-align: ${(props) => props.align || 'left'};
  color: ${(props) => props.color || props.theme.color.font};
`;

/** Texto com a fonte do app (Comfortaa), carregada uma vez na abertura (StarterView). */
export default function Label({ children, ...props }: ILabelProps) {
  return <LabelStyle {...props}>{children}</LabelStyle>;
}
