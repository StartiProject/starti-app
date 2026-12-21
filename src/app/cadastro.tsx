import { zodResolver } from '@hookform/resolvers/zod';
import { Link, router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { ApiError, messageOf } from '../api/problem';
import { useAuth } from '../auth/AuthProvider';
import { TERMS_VERSION } from '../auth/types';
import { Button } from '../components/Button';
import { Checkbox } from '../components/Checkbox';
import { Screen } from '../components/Screen';
import { Body, ErrorText, Title } from '../components/Text';
import { TextField } from '../components/TextField';

/** As mesmas regras do RegisterUserValidator da API, para o erro aparecer antes do envio. */
const schema = z.object({
  name: z.string().trim().min(1, 'Informe o seu nome.').max(100, 'Use até 100 caracteres.'),
  email: z.string().trim().min(1, 'Campo obrigatório.').pipe(z.email('Informe um e-mail válido.')),
  password: z
    .string()
    .min(8, 'A senha precisa ter pelo menos 8 caracteres.')
    .max(128, 'A senha pode ter até 128 caracteres.')
    .regex(/^(?=.*\p{L})(?=.*\d).*$/u, 'Use letras e números na senha.'),
  isAdult: z.boolean().refine((v) => v, 'O StartTI é, por enquanto, só para maiores de 18 anos.'),
  acceptedTerms: z.boolean().refine((v) => v, 'Para criar a conta, aceite os termos.'),
});

type RegisterForm = z.infer<typeof schema>;

/** Campos da API com nome diferente no formulário. */
const apiFieldToForm: Record<string, keyof RegisterForm> = {
  acceptedTermsVersion: 'acceptedTerms',
};

export default function Register() {
  const { register } = useAuth();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', password: '', isAdult: false, acceptedTerms: false },
  });

  const submit = handleSubmit(async ({ name, email, password, isAdult }) => {
    try {
      await register({ name, email, password, isAdult, acceptedTermsVersion: TERMS_VERSION });
      router.replace('/inicio');
    } catch (error) {
      const fields = error instanceof ApiError ? Object.entries(error.fieldErrors) : [];
      for (const [field, message] of fields) {
        setError(apiFieldToForm[field] ?? (field as keyof RegisterForm), { message });
      }
      if (fields.length === 0) setError('root', { message: messageOf(error) });
    }
  });

  return (
    <Screen>
      <Title>Criar conta</Title>
      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <TextField
            label="Nome"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            autoComplete="name"
            error={errors.name?.message}
          />
        )}
      />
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
            autoComplete="new-password"
            error={errors.password?.message}
          />
        )}
      />
      <Body muted>Pelo menos 8 caracteres, com letras e números.</Body>
      <Controller
        control={control}
        name="isAdult"
        render={({ field }) => (
          <Checkbox
            checked={field.value}
            onChange={field.onChange}
            label="Tenho 18 anos ou mais"
            accessibilityLabel="Tenho 18 anos ou mais"
            error={errors.isAdult?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="acceptedTerms"
        render={({ field }) => (
          <Checkbox
            checked={field.value}
            onChange={field.onChange}
            label={`Li e aceito os termos de uso e a política de privacidade (versão ${TERMS_VERSION})`}
            accessibilityLabel="Aceito os termos de uso e a política de privacidade"
            error={errors.acceptedTerms?.message}
          />
        )}
      />
      <Link href="/termos">Ler os termos</Link>
      {errors.root?.message ? <ErrorText>{errors.root.message}</ErrorText> : null}
      <Button
        label={isSubmitting ? 'Criando…' : 'Criar conta'}
        onPress={submit}
        busy={isSubmitting}
      />
      <Body muted>
        Já tem conta? <Link href="/entrar">Entrar</Link>
      </Body>
    </Screen>
  );
}
