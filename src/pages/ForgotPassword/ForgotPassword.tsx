import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';
import { z } from 'zod';
import { messageOf } from '../../core/api/problem';
import { authApi } from '../../core/auth/auth-api';
import { useSession } from '../../core/auth/SessionProvider';
import AuthLayout from '../../components/BackgroundImage/AuthLayout';
import Button from '../../components/Button/Button';
import Notice from '../../components/Notice/Notice';
import TextField from '../../components/TextField/TextField';
import TextLink from '../../components/TextLink/TextLink';
import { Body, ErrorText, Title } from '../../components/Typography/Typography';
import type { RootScreenProps } from '../../starter/navigation.types';

const schema = z.object({
  email: z.string().trim().min(1, 'Campo obrigatório.').pipe(z.email('Informe um e-mail válido.')),
});

type ForgotForm = z.infer<typeof schema>;

export const SENT =
  'Se houver uma conta com esse e-mail, enviamos um link para trocar a senha. Ele vale por 30 minutos.';

/** Pedido de recuperação (US-30). A resposta é a mesma exista a conta ou não. */
export default function ForgotPasswordPage({ navigation }: RootScreenProps<'EsqueciSenha'>) {
  const { status } = useSession();
  const [sent, setSent] = useState(false);
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotForm>({ resolver: zodResolver(schema), defaultValues: { email: '' } });

  const submit = handleSubmit(async ({ email }) => {
    try {
      await authApi.requestPasswordReset(email);
      setSent(true);
    } catch (error) {
      // Só chega aqui com o limite de pedidos (429) ou sem rede.
      setError('root', { message: messageOf(error) });
    }
  });

  const back = () =>
    status === 'anonymous' ? navigation.navigate('Entrar') : navigation.navigate('Abas');

  return (
    <AuthLayout>
      <Title>Esqueci a senha</Title>
      {sent ? (
        <>
          <Notice>
            <Body>{SENT}</Body>
          </Notice>
          <Body muted>
            Não chegou? Confira a caixa de spam ou peça de novo daqui a alguns minutos.
          </Body>
          <Button label="Voltar para o login" onPress={back} />
        </>
      ) : (
        <>
          <Body muted>
            Informe o e-mail da sua conta. Vamos enviar um link para você criar uma senha nova.
          </Body>
          <Controller
            control={control}
            name="email"
            render={({ field }) => (
              <TextField
                label="E-mail"
                placeholder="seu@email.com"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                onSubmitEditing={() => void submit()}
                error={errors.email?.message}
              />
            )}
          />
          {errors.root?.message ? <ErrorText>{errors.root.message}</ErrorText> : null}
          <Button label="Enviar o link" onPress={submit} busy={isSubmitting} />
          <View style={{ alignItems: 'center' }}>
            <TextLink onPress={back}>Voltar para o login</TextLink>
          </View>
        </>
      )}
    </AuthLayout>
  );
}
