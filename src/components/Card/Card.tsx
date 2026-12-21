import type { ReactNode } from 'react';
import { Platform } from 'react-native';
import { styled } from 'styled-components/native';

interface ICardStyleProps {
  height?: number;
  width?: number;
}

const CardStyle = styled.View<ICardStyleProps>`
  height: ${(props) => (props.height ? props.height + `px` : 'auto')};
  width: ${(props) => (props.width ? props.width + `px` : 'auto')};
  background-color: ${(props) => props.theme.color.primary};
  border-radius: 25px;
  padding: 20px;
  gap: 12px;

  ${Platform.select({
    ios: `
      shadow-color: #c1c1c1;
      shadow-offset: 0px 2px;
      shadow-opacity: 0.1;
      shadow-radius: 4px;
    `,
    android: `
      elevation: 2.5;
    `,
    default: `
      box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.06);
    `,
  })}
`;

export default function Card({ height, width, children }: ICardProps) {
  return (
    <CardStyle height={height} width={width}>
      {children}
    </CardStyle>
  );
}

interface ICardProps {
  height?: number;
  width?: number;
  children?: ReactNode;
}
