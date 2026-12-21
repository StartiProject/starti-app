import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LogoSvg from '../Icons/LogoSvg';
import BackgroundImageContainer from './BackgroundImageContainer';

/** Fundo e logo das telas de quem ainda não entrou (login e cadastro), com rolagem quando o teclado abre. */
export default function AuthLayout({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <BackgroundImageContainer>
      <KeyboardAvoidingView
        style={{ flex: 1, width: '100%' }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: insets.top + 40,
            paddingBottom: insets.bottom + 40,
            gap: 48,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <LogoSvg />
          <View style={{ width: '85%', maxWidth: 420, gap: 16 }}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </BackgroundImageContainer>
  );
}
