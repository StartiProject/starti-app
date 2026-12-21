import { useTheme } from 'styled-components/native';
import Label from '../Label/Label';

interface ITextLinkProps {
  children: string;
  onPress(): void;
  size?: number;
}

/** Trecho de texto que leva a outra tela (o "cadastre-se :)" do login). */
export default function TextLink({ children, onPress, size = 14 }: ITextLinkProps) {
  const theme = useTheme();
  return (
    <Label
      accessibilityRole="link"
      onPress={onPress}
      size={size}
      bold
      color={theme.color.accent}
      suppressHighlighting
    >
      {children}
    </Label>
  );
}
