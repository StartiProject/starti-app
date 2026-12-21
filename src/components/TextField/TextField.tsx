import { Platform, TextInput, View, type TextInputProps } from 'react-native';
import { styled, useTheme } from 'styled-components/native';
import Label from '../Label/Label';
import { ErrorText } from '../Typography/Typography';

interface ITextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
}

const InputStyle = styled(TextInput)<{ invalid?: boolean }>`
  height: 60px;
  padding: 0 16px;
  font-family: 'Comfortaa-Regular';
  font-size: 16px;
  color: ${(props) => props.theme.color.font};
  background-color: ${(props) => props.theme.color.primary};
  border-radius: 10px;
  border-width: 1px;
  border-color: ${(props) => (props.invalid ? props.theme.color.danger : props.theme.color.primary)};

  ${Platform.select({
    ios: `
      shadow-color: #cacacac8;
      shadow-offset: 1px 2px;
      shadow-opacity: 0.7;
      shadow-radius: 4px;
    `,
    android: `elevation: 2.5;`,
    default: '',
  })}
`;

const FieldStyle = styled(View)`
  gap: 6px;
`;

export default function TextField({ label, error, ...input }: ITextFieldProps) {
  const theme = useTheme();
  return (
    <FieldStyle>
      <Label size={13} bold>
        {label}
      </Label>
      <InputStyle
        accessibilityLabel={label}
        accessibilityHint={error}
        placeholderTextColor={theme.color.muted}
        invalid={!!error}
        {...input}
      />
      {error ? <ErrorText>{error}</ErrorText> : null}
    </FieldStyle>
  );
}
