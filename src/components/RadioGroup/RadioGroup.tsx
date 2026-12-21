import { Pressable, View } from 'react-native';
import { styled, useTheme } from 'styled-components/native';
import Label from '../Label/Label';

export interface RadioOption<T> {
  value: T;
  label: string;
  accessibilityLabel?: string;
}

interface IRadioGroupProps<T> {
  label: string;
  options: RadioOption<T>[];
  value: T | null;
  onChange(value: T): void;
  horizontal?: boolean;
  invalid?: boolean;
}

const GroupStyle = styled(View)<{ horizontal?: boolean }>`
  flex-direction: ${(props) => (props.horizontal ? 'row' : 'column')};
  gap: 8px;
`;

const OptionStyle = styled(Pressable)<{
  selected: boolean;
  invalid?: boolean;
  horizontal?: boolean;
}>`
  min-height: 48px;
  padding: 0 ${(props) => (props.horizontal ? '0px' : '14px')};
  ${(props) => (props.horizontal ? 'flex: 1; align-items: center;' : '')}
  justify-content: center;
  border-radius: 10px;
  border-width: 1px;
  border-color: ${(props) =>
    props.selected
      ? props.theme.color.accent
      : props.invalid
        ? props.theme.color.danger
        : props.theme.color.border};
  background-color: ${(props) =>
    props.selected ? props.theme.color.accent : props.theme.color.primary};
`;

export default function RadioGroup<T extends string | number>({
  label,
  options,
  value,
  onChange,
  horizontal,
  invalid,
}: IRadioGroupProps<T>) {
  const theme = useTheme();
  return (
    <GroupStyle accessibilityRole="radiogroup" accessibilityLabel={label} horizontal={horizontal}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <OptionStyle
            key={String(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={option.accessibilityLabel ?? option.label}
            onPress={() => onChange(option.value)}
            selected={selected}
            invalid={invalid}
            horizontal={horizontal}
          >
            <Label size={15} bold={selected} color={selected ? theme.color.accentText : undefined}>
              {option.label}
            </Label>
          </OptionStyle>
        );
      })}
    </GroupStyle>
  );
}
