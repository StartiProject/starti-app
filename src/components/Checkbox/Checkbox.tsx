import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { styled, useTheme } from 'styled-components/native';
import Label from '../Label/Label';
import { ErrorText } from '../Typography/Typography';

interface ICheckboxProps {
  checked: boolean;
  onChange(checked: boolean): void;
  label: ReactNode;
  accessibilityLabel: string;
  error?: string;
}

const RowStyle = styled(Pressable)`
  flex-direction: row;
  align-items: center;
  gap: 12px;
  min-height: 48px;
`;

const BoxStyle = styled(View)<{ checked: boolean }>`
  width: 24px;
  height: 24px;
  border-radius: 6px;
  border-width: 2px;
  border-color: ${(props) => props.theme.color.accent};
  background-color: ${(props) => (props.checked ? props.theme.color.accent : 'transparent')};
  align-items: center;
  justify-content: center;
`;

export default function Checkbox({
  checked,
  onChange,
  label,
  accessibilityLabel,
  error,
}: ICheckboxProps) {
  const theme = useTheme();
  return (
    <View style={{ gap: 4 }}>
      <RowStyle
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel={accessibilityLabel}
        onPress={() => onChange(!checked)}
      >
        <BoxStyle checked={checked}>
          {checked ? (
            <Label color={theme.color.accentText} size={14} bold>
              ✓
            </Label>
          ) : null}
        </BoxStyle>
        <View style={{ flex: 1 }}>
          <Label size={14}>{label}</Label>
        </View>
      </RowStyle>
      {error ? <ErrorText>{error}</ErrorText> : null}
    </View>
  );
}
