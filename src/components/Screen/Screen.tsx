import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useTheme } from 'styled-components/native';

/** Página com rolagem e largura máxima de leitura, igual no celular e no navegador. */
export default function Screen({ children }: { children: ReactNode }) {
  const theme = useTheme();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.color.background }}
      contentContainerStyle={{ flexGrow: 1, padding: 20 }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={{ width: '100%', maxWidth: 560, alignSelf: 'center', gap: 16 }}>{children}</View>
    </ScrollView>
  );
}
