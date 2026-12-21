import { Platform, TouchableOpacity } from 'react-native';
import { styled, useTheme } from 'styled-components/native';
import Label from '../Label/Label';
import Loading from '../Loading/Loading';

type Variant = 'primary' | 'secondary' | 'text';

interface IButtonProps {
  label: string;
  onPress(): void;
  variant?: Variant;
  busy?: boolean;
  disabled?: boolean;
}

const height = '60px';

const ButtonStyle = styled(TouchableOpacity)<{ variant: Variant; inactive?: boolean }>`
  min-height: ${(props) => (props.variant === 'text' ? '48px' : height)};
  padding: 10px 20px;
  border-radius: 10px;
  flex-direction: row;
  gap: 10px;
  align-items: center;
  justify-content: center;
  background-color: ${(props) =>
    props.variant === 'primary'
      ? props.theme.color.accent
      : props.variant === 'secondary'
        ? props.theme.color.primary
        : 'transparent'};
  border-width: ${(props) => (props.variant === 'secondary' ? '1px' : '0px')};
  border-color: ${(props) => props.theme.color.accent};
  opacity: ${(props) => (props.inactive ? 0.6 : 1)};

  ${(props) =>
    props.variant === 'primary'
      ? Platform.select({
          ios: `
            shadow-color: #cacacac8;
            shadow-offset: 1px 2px;
            shadow-opacity: 0.7;
            shadow-radius: 4px;
          `,
          android: `elevation: 2.5;`,
          default: '',
        })
      : ''}
`;

/** Botão do app. O texto aparece em caixa alta, como na tela de login original. */
export default function Button({
  label,
  onPress,
  variant = 'primary',
  busy,
  disabled,
}: IButtonProps) {
  const theme = useTheme();
  const inactive = disabled || busy;
  const color = variant === 'primary' ? theme.color.accentText : theme.color.accent;

  return (
    <ButtonStyle
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!inactive, busy: !!busy }}
      disabled={inactive}
      onPress={onPress}
      variant={variant}
      inactive={inactive}
    >
      {busy ? <Loading size={22} /> : null}
      <Label color={color} size={14} bold>
        {variant === 'text' ? label : label.toUpperCase()}
      </Label>
    </ButtonStyle>
  );
}
