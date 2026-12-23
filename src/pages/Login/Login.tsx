import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';
import { useTheme } from 'styled-components/native';
import { z } from 'zod';
import { messageOf } from '../../core/api/problem';
import { useSession } from '../../core/auth/SessionProvider';
import AuthLayout from '../../components/BackgroundImage/AuthLayout';
import Button from '../../components/Button/Button';
import Label from '../../components/Label/Label';
import TextField from '../../components/TextField/TextField';
import TextLink from '../../components/TextLink/TextLink';
import { ErrorText } from '../../components/Typography/Typography';
import type { RootScreenProps } from '../../starter/navigation.types';

const schema = z.object({
  email: z.string().trim().min(1, 'Campo obrigatório.').pipe(z.email('Informe um e-mail válido.')),
  password: z.string().min(1, 'Campo obrigatório.'),
});

type LoginForm = z.infer<typeof schema>;

/** Login (US-15). Depois de entrar, a navegação troca sozinha para as abas, ou para o link que a pessoa abriu. */
const LoginPage = ({ navigation }: RootScreenProps<'Entrar'>) => {
  const theme = useTheme();
  const { login } = useSession();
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
    } catch (error) {
      // A API não diz se o e-mail existe: a mensagem é a mesma para e-mail ou senha errados.
      setError('root', { message: messageOf(error) });
    }
  });

  return (
    <AuthLayout>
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
      <View style={{ alignItems: 'flex-end' }}>
        <TextLink onPress={() => navigation.navigate('EsqueciSenha')}>Esqueci a senha</TextLink>
      </View>
      {errors.root?.message ? <ErrorText>{errors.root.message}</ErrorText> : null}
      <Button label="Acessar" onPress={submit} busy={isSubmitting} />
      <Label size={14} color={theme.color.muted} align="center">
        Ainda não possui um login?{' '}
        <TextLink onPress={() => navigation.navigate('Cadastro')}>cadastre-se :)</TextLink>
      </Label>
    </AuthLayout>
  );
};

export default LoginPage;
