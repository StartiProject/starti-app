import type { ReactNode } from 'react';
import { View } from 'react-native';
import { styled } from 'styled-components/native';

const NoticeStyle = styled(View)`
  gap: 8px;
  padding: 16px;
  border-radius: 16px;
  border-width: 1px;
  border-color: ${(props) => props.theme.color.emphasis};
  background-color: ${(props) => props.theme.color.notice};
`;

/** Aviso que interrompe o fluxo (conflito de gravação, conta sem acesso…), anunciado como alerta. */
export default function Notice({ children }: { children: ReactNode }) {
  return <NoticeStyle accessibilityRole="alert">{children}</NoticeStyle>;
}
