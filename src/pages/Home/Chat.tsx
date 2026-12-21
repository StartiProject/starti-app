import Card from '../../components/Card/Card';
import Screen from '../../components/Screen/Screen';
import { Body, Subtitle, Title } from '../../components/Typography/Typography';

/** Aba Chat. O orientador com IA ainda não existe. */
export default function ChatPage() {
  return (
    <Screen>
      <Title>Chat</Title>
      <Card>
        <Subtitle>Em breve</Subtitle>
        <Body muted>
          Aqui você vai poder conversar com o orientador do StartTI sobre o seu plano de estudos.
        </Body>
      </Card>
    </Screen>
  );
}
