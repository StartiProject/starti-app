import type { ReactNode } from 'react';
import { useTheme } from 'styled-components/native';
import Label from '../Label/Label';

export function Title({ children }: { children: ReactNode }) {
  return (
    <Label accessibilityRole="header" size={24} bold>
      {children}
    </Label>
  );
}

export function Subtitle({ children }: { children: ReactNode }) {
  return (
    <Label accessibilityRole="header" size={17} bold>
      {children}
    </Label>
  );
}

export function Body({ children, muted }: { children: ReactNode; muted?: boolean }) {
  const theme = useTheme();
  return (
    <Label size={15} color={muted ? theme.color.muted : undefined}>
      {children}
    </Label>
  );
}

/** Mensagem de erro anunciada pelos leitores de tela. */
export function ErrorText({ children }: { children: ReactNode }) {
  const theme = useTheme();
  return (
    <Label
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      size={14}
      color={theme.color.danger}
    >
      {children}
    </Label>
  );
}
