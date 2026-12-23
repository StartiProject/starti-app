import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';
import { z } from 'zod';
import { ApiError, messageOf } from '../../core/api/problem';
import { authApi } from '../../core/auth/auth-api';
import { PASSWORD_HINT, passwordSchema } from '../../core/auth/password-rules';
import { useSession } from '../../core/auth/SessionProvider';
import AuthLayout from '../../components/BackgroundImage/AuthLayout';
import Button from '../../components/Button/Button';
import Notice from '../../components/Notice/Notice';
import TextField from '../../components/TextField/TextField';
import TextLink from '../../components/TextLink/TextLink';
import { Body, ErrorText, Title } from '../../components/Typography/Typography';
import type { RootScreenProps } from '../../starter/navigation.types';

const schema = z
  .object({ newPassword: passwordSchema, confirmation: z.string() })
  .refine((v) => v.newPassword === v.confirmation, {
    path: ['confirmation'],
    message: 'As duas senhas precisam ser iguais.',
  });

type ResetForm = z.infer<typeof schema>;

/** O mesmo texto da API (`auth.reset_link_invalid`), para o link que falta no endereço. */
export const INVALID_LINK = 'Este link não vale mais. Peça um novo para trocar a senha.';

/**
 * Senha nova pelo link do e-mail (US-30). Link usado, vencido, trocado ou inventado recebe a mesma mensagem, com o
 * caminho para pedir outro. Depois da troca a API encerra todas as sessões; se a pessoa estava logada aqui, sai também.
 */
export default function ResetPasswordPage({
  navigation,
  route,
}: RootScreenProps<'RedefinirSenha'>) {
  const { status, logout } = useSession();
  const token = route.params?.token ?? '';
  const [invalid, setInvalid] = useState<string | null>(token ? null : INVALID_LINK);
  const [done, setDone] = useState(false);
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetForm>({
    resolver: zodResolver(schema),
    defaultValues: { newPassword: '', confirmation: '' },
  });

  const submit = handleSubmit(async ({ newPassword }) => {
    try {
      await authApi.confirmPasswordReset(token, newPassword);
      if (status !== 'anonymous') await logout();
      setDone(true);
    } catch (error) {
      const fields = error instanceof ApiError ? error.fieldErrors : {};
      if (fields.token) setInvalid(fields.token);
      else if (fields.newPassword) setError('newPassword', { message: fields.newPassword });
      else setError('root', { message: messageOf(error) });
    }
  });

  const toLogin = () => navigation.navigate('Entrar');

  return (
    <AuthLayout>
      <Title>Nova senha</Title>
      {done ? (
        <>
          <Notice>
            <Body>
              Senha trocada. Entre com a senha nova; as outras sessões da conta foram encerradas.
            </Body>
          </Notice>
          <Button label="Ir para o login" onPress={toLogin} />
        </>
      ) : invalid ? (
        <>
          <Notice>
            <Body>{invalid}</Body>
          </Notice>
          <Button label="Pedir um novo link" onPress={() => navigation.navigate('EsqueciSenha')} />
          {status === 'anonymous' ? (
            <View style={{ alignItems: 'center' }}>
              <TextLink onPress={toLogin}>Voltar para o login</TextLink>
            </View>
          ) : null}
        </>
      ) : (
        <>
          <Controller
            control={control}
            name="newPassword"
            render={({ field }) => (
              <TextField
                label="Senha nova"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                secureTextEntry
                autoComplete="new-password"
                error={errors.newPassword?.message}
              />
            )}
          />
          <Body muted>{PASSWORD_HINT}</Body>
          <Controller
            control={control}
            name="confirmation"
            render={({ field }) => (
              <TextField
                label="Repita a senha nova"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                secureTextEntry
                autoComplete="new-password"
                onSubmitEditing={() => void submit()}
                error={errors.confirmation?.message}
              />
            )}
          />
          {errors.root?.message ? <ErrorText>{errors.root.message}</ErrorText> : null}
          <Button label="Trocar a senha" onPress={submit} busy={isSubmitting} />
        </>
      )}
    </AuthLayout>
  );
}
