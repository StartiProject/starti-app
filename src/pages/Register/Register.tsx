import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';
import { z } from 'zod';
import { ApiError, messageOf } from '../../core/api/problem';
import { useSession } from '../../core/auth/SessionProvider';
import { TERMS_VERSION } from '../../core/auth/types';
import AuthLayout from '../../components/BackgroundImage/AuthLayout';
import Button from '../../components/Button/Button';
import Checkbox from '../../components/Checkbox/Checkbox';
import TextField from '../../components/TextField/TextField';
import TextLink from '../../components/TextLink/TextLink';
import { Body, ErrorText, Title } from '../../components/Typography/Typography';
import type { RootScreenProps } from '../../starter/navigation.types';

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

/** Cadastro (US-15). Com a conta criada, a navegação troca sozinha para as abas. */
export default function RegisterPage({ navigation }: RootScreenProps<'Cadastro'>) {
  const { register } = useSession();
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
    } catch (error) {
      const fields = error instanceof ApiError ? Object.entries(error.fieldErrors) : [];
      for (const [field, message] of fields) {
        setError(apiFieldToForm[field] ?? (field as keyof RegisterForm), { message });
      }
      if (fields.length === 0) setError('root', { message: messageOf(error) });
    }
  });

  return (
    <AuthLayout>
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
      <TextLink onPress={() => navigation.navigate('Termos')}>Ler os termos</TextLink>
      {errors.root?.message ? <ErrorText>{errors.root.message}</ErrorText> : null}
      <Button label="Criar conta" onPress={submit} busy={isSubmitting} />
      <View style={{ alignItems: 'center' }}>
        <TextLink onPress={() => navigation.navigate('Entrar')}>Já tenho conta</TextLink>
      </View>
    </AuthLayout>
  );
}
