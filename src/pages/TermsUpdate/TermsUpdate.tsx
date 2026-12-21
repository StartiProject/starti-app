import { useState } from 'react';
import { View } from 'react-native';
import { messageOf } from '../../core/api/problem';
import { useSession } from '../../core/auth/SessionProvider';
import { TERMS_VERSION } from '../../core/auth/types';
import Button from '../../components/Button/Button';
import Card from '../../components/Card/Card';
import Checkbox from '../../components/Checkbox/Checkbox';
import Screen from '../../components/Screen/Screen';
import TextLink from '../../components/TextLink/TextLink';
import { Body, ErrorText, Subtitle, Title } from '../../components/Typography/Typography';
import type { RootScreenProps } from '../../starter/navigation.types';

/** Novo aceite dos termos (US-13). Depois do aceite, a navegação libera as abas sozinha. */
export default function TermsUpdatePage({ navigation }: RootScreenProps<'TermosAtualizados'>) {
  const { acceptTerms } = useSession();
  const [accepted, setAccepted] = useState(false);
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const accept = async () => {
    setTouched(true);
    if (!accepted) return;
    setBusy(true);
    setError(null);
    try {
      await acceptTerms(TERMS_VERSION);
    } catch (e) {
      setError(messageOf(e));
      setBusy(false);
    }
  };

  return (
    <Screen>
      <View style={{ height: 24 }} />
      <Title>Os termos mudaram</Title>
      <Body muted>Versão {TERMS_VERSION}. Para continuar, leia o que mudou e aceite.</Body>
      <Card>
        <Subtitle>O que mudou</Subtitle>
        <Body>
          • Passamos a guardar as respostas do diagnóstico e o perfil calculado a partir delas.
        </Body>
        <Body>• Elas servem só para indicar trilhas e montar o seu plano de estudos.</Body>
        <Body>• Você pode pedir a exclusão desses dados como de qualquer outro (LGPD).</Body>
        <TextLink onPress={() => navigation.navigate('Termos')}>Ler os termos completos</TextLink>
      </Card>
      <Checkbox
        checked={accepted}
        onChange={setAccepted}
        label={`Li e aceito os termos da versão ${TERMS_VERSION}`}
        accessibilityLabel={`Aceito os termos da versão ${TERMS_VERSION}`}
        error={touched && !accepted ? 'Para continuar, aceite os termos.' : undefined}
      />
      {error ? <ErrorText>{error}</ErrorText> : null}
      <Button label="Aceitar e continuar" onPress={accept} busy={busy} />
    </Screen>
  );
}
