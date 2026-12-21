import { Link, Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { messageOf } from '../api/problem';
import { safeReturnPath, useAuth } from '../auth/AuthProvider';
import { TERMS_VERSION } from '../auth/types';
import { Button } from '../components/Button';
import { Checkbox } from '../components/Checkbox';
import { Loading } from '../components/Loading';
import { Screen } from '../components/Screen';
import { Body, ErrorText, Subtitle, Title } from '../components/Text';

/** Novo aceite dos termos (US-13): o que mudou e o aceite da versão atual. */
export default function TermsUpdate() {
  const { status, user, acceptTerms } = useAuth();
  const { voltar } = useLocalSearchParams<{ voltar?: string }>();
  const [accepted, setAccepted] = useState(false);
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (status === 'restoring') return <Loading />;
  if (status === 'anonymous') return <Redirect href="/entrar" />;
  if (!user?.pendingTermsVersion) return <Redirect href={safeReturnPath(voltar) as '/inicio'} />;

  const accept = async () => {
    setTouched(true);
    if (!accepted) return;
    setBusy(true);
    setError(null);
    try {
      await acceptTerms(TERMS_VERSION);
      router.replace(safeReturnPath(voltar) as '/inicio');
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Title>Os termos mudaram</Title>
      <Body muted>Versão {TERMS_VERSION}. Para continuar, leia o que mudou e aceite.</Body>
      <Subtitle>O que mudou</Subtitle>
      <Body>
        • Passamos a guardar as respostas do diagnóstico e o perfil calculado a partir delas.
      </Body>
      <Body>• Elas servem só para indicar trilhas e montar o seu plano de estudos.</Body>
      <Body>• Você pode pedir a exclusão desses dados como de qualquer outro (LGPD).</Body>
      <Link href="/termos">Ler os termos completos</Link>
      <Checkbox
        checked={accepted}
        onChange={setAccepted}
        label={`Li e aceito os termos da versão ${TERMS_VERSION}`}
        accessibilityLabel={`Aceito os termos da versão ${TERMS_VERSION}`}
        error={touched && !accepted ? 'Para continuar, aceite os termos.' : undefined}
      />
      {error ? <ErrorText>{error}</ErrorText> : null}
      <Button label={busy ? 'Salvando…' : 'Aceitar e continuar'} onPress={accept} busy={busy} />
    </Screen>
  );
}
