import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, space, touchTarget } from '../theme/theme';
import { ErrorText } from './Text';

interface Props {
  checked: boolean;
  onChange(checked: boolean): void;
  label: ReactNode;
  accessibilityLabel: string;
  error?: string;
}

export function Checkbox({ checked, onChange, label, accessibilityLabel, error }: Props) {
  return (
    <View style={styles.wrapper}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel={accessibilityLabel}
        onPress={() => onChange(!checked)}
        style={styles.row}
      >
        <View style={[styles.box, checked && styles.checked]}>
          {checked ? <Text style={styles.mark}>✓</Text> : null}
        </View>
        <Text style={styles.label}>{label}</Text>
      </Pressable>
      {error ? <ErrorText>{error}</ErrorText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: space[1] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: touchTarget },
  box: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: { backgroundColor: colors.primary },
  mark: { color: colors.primaryText, fontWeight: '700' },
  label: { flex: 1, fontSize: 16, color: colors.text },
});
