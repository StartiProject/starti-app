import { zodResolver } from '@hookform/resolvers/zod';
import { Link, router, useLocalSearchParams } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { messageOf } from '../api/problem';
import { safeReturnPath, useAuth } from '../auth/AuthProvider';
import { Button } from '../components/Button';
import { Screen } from '../components/Screen';
import { Body, ErrorText, Title } from '../components/Text';
import { TextField } from '../components/TextField';

const schema = z.object({
  email: z.string().trim().min(1, 'Campo obrigatório.').pipe(z.email('Informe um e-mail válido.')),
  password: z.string().min(1, 'Campo obrigatório.'),
});

type LoginForm = z.infer<typeof schema>;

export default function Login() {
  const { login } = useAuth();
  const { voltar } = useLocalSearchParams<{ voltar?: string }>();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const submit = handleSubmit(async (values) => {
    try {
      await login(values);
      router.replace(safeReturnPath(voltar) as '/inicio');
    } catch (error) {
      // A API não diz se o e-mail existe: a mensagem é a mesma para e-mail ou senha errados.
      setError('root', { message: messageOf(error) });
    }
  });

  return (
    <Screen>
      <Title>Entrar</Title>
      <Controller
        control={control}
        name="email"
        render={({ field }) => (
          <TextField
            label="E-mail"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            error={errors.email?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field }) => (
          <TextField
            label="Senha"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            secureTextEntry
            autoComplete="current-password"
            onSubmitEditing={() => void submit()}
            error={errors.password?.message}
          />
        )}
      />
      {errors.root?.message ? <ErrorText>{errors.root.message}</ErrorText> : null}
      <Button label={isSubmitting ? 'Entrando…' : 'Entrar'} onPress={submit} busy={isSubmitting} />
      <Body muted>
        Ainda não tem conta? <Link href="/cadastro">Criar conta</Link>
      </Body>
    </Screen>
  );
}
