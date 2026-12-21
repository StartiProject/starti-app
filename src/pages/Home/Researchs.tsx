import Card from '../../components/Card/Card';
import Screen from '../../components/Screen/Screen';
import { Body, Subtitle, Title } from '../../components/Typography/Typography';

/** Aba Pesquisas. As trilhas e os conteúdos curados ainda não existem na API. */
export default function ResearchsPage() {
  return (
    <Screen>
      <Title>Pesquisas</Title>
      <Card>
        <Subtitle>Em breve</Subtitle>
        <Body muted>
          Aqui vão aparecer as trilhas indicadas para o seu perfil e os conteúdos revisados pela
          curadoria.
        </Body>
      </Card>
    </Screen>
  );
}
