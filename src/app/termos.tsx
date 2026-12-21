import { StyleSheet, Text, View } from 'react-native';
import { TERMS_VERSION } from '../auth/types';
import { Screen } from '../components/Screen';
import { Body, Subtitle, Title } from '../components/Text';
import { colors, space } from '../theme/theme';

/**
 * Texto dos termos. Ao mudar o conteúdo, suba `TERMS_VERSION` e `Terms:CurrentVersion` na API juntos:
 * o aceite gravado aponta para esta versão.
 */
export default function Terms() {
  return (
    <Screen>
      <Title>Termos de uso e política de privacidade</Title>
      <Body muted>Versão {TERMS_VERSION}</Body>

      <Subtitle>O que é o StartTI</Subtitle>
      <Body>
        Um orientador de carreira em tecnologia. Ele sugere trilhas de estudo e um plano de 30 dias
        a partir das suas respostas. As sugestões são orientação, não garantia de emprego ou de
        resultado.
      </Body>

      <Subtitle>Quem pode usar</Subtitle>
      <Body>Por enquanto, só pessoas com 18 anos ou mais.</Body>

      <Subtitle>Dados que coletamos</Subtitle>
      <Item strong="Nome e e-mail" text=", para identificar a sua conta." />
      <Item strong="Senha" text=", guardada apenas como hash; ninguém consegue lê-la." />
      <Item
        strong="Registros de acesso"
        text=" (data do cadastro, logins, aceite destes termos), para a segurança da conta."
      />
      <Item
        strong="Respostas do diagnóstico"
        text=" (o seu momento, o tempo que tem para estudar e as suas afinidades) e o perfil calculado a partir delas, para indicar trilhas e montar o seu plano."
      />
      <Body>Não pedimos data de nascimento, documento nem telefone.</Body>

      <Subtitle>Como usamos</Subtitle>
      <Body>
        Só para entregar o serviço: o seu diagnóstico, o seu plano e o acompanhamento. Não vendemos
        nem compartilhamos os seus dados com terceiros para publicidade.
      </Body>

      <Subtitle>Seus direitos (LGPD)</Subtitle>
      <Body>
        Você pode pedir acesso, correção ou exclusão dos seus dados a qualquer momento. Enquanto a
        exclusão pela própria conta não estiver disponível, o pedido é feito pelo canal de contato
        do projeto.
      </Body>

      <Subtitle>Mudanças</Subtitle>
      <Body>Se estes termos mudarem, a versão muda e pediremos um novo aceite.</Body>
      <Item
        strong="2027-01"
        text=": passamos a guardar as respostas do diagnóstico e o perfil calculado a partir delas."
      />
      <Item strong="2026-12" text=": primeira versão." />
    </Screen>
  );
}

function Item({ strong, text }: { strong: string; text: string }) {
  return (
    <View style={styles.item}>
      <Text style={styles.bullet}>•</Text>
      <Text style={styles.text}>
        <Text style={styles.strong}>{strong}</Text>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row', gap: space[2] },
  bullet: { fontSize: 16, color: colors.text },
  text: { flex: 1, fontSize: 16, lineHeight: 24, color: colors.text },
  strong: { fontWeight: '700' },
});
