import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, space, touchTarget } from '../theme/theme';

export interface RadioOption<T> {
  value: T;
  label: string;
  accessibilityLabel?: string;
}

interface Props<T> {
  label: string;
  options: RadioOption<T>[];
  value: T | null;
  onChange(value: T): void;
  horizontal?: boolean;
  invalid?: boolean;
}

export function RadioGroup<T extends string | number>({
  label,
  options,
  value,
  onChange,
  horizontal,
  invalid,
}: Props<T>) {
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={[styles.group, horizontal && styles.horizontal]}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={String(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={option.accessibilityLabel ?? option.label}
            onPress={() => onChange(option.value)}
            style={[
              styles.option,
              horizontal && styles.optionHorizontal,
              selected && styles.selected,
              invalid && !selected && styles.invalid,
            ]}
          >
            <Text style={[styles.text, selected && styles.selectedText]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: space[2] },
  horizontal: { flexDirection: 'row' },
  option: {
    minHeight: touchTarget,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius,
    paddingHorizontal: space[3],
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  optionHorizontal: { flex: 1, alignItems: 'center', paddingHorizontal: 0 },
  selected: { borderColor: colors.primary, backgroundColor: colors.primary },
  invalid: { borderColor: colors.danger },
  text: { fontSize: 16, color: colors.text },
  selectedText: { color: colors.primaryText, fontWeight: '600' },
});
