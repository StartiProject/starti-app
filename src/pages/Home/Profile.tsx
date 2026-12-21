import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { useSession } from '../../core/auth/SessionProvider';
import Button from '../../components/Button/Button';
import Card from '../../components/Card/Card';
import Screen from '../../components/Screen/Screen';
import TextLink from '../../components/TextLink/TextLink';
import { Body, Subtitle, Title } from '../../components/Typography/Typography';
import { toggleTheme } from '../../redux/slice/themeSlice';
import type { RootState } from '../../redux/store';

/** Aba Perfil: a conta, o tema e a saída. Sair revoga a sessão na API e apaga o token do aparelho. */
export default function ProfilePage() {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const mode = useSelector((state: RootState) => state.theme);
  const { user, logout } = useSession();

  return (
    <Screen>
      <Title>Perfil</Title>
      <Card>
        <Subtitle>{user?.name}</Subtitle>
        <Body muted>{user?.email}</Body>
      </Card>
      <Card>
        <Subtitle>Aparência</Subtitle>
        <Button
          label={mode === 'light' ? 'Usar tema escuro' : 'Usar tema claro'}
          variant="secondary"
          onPress={() => dispatch(toggleTheme())}
        />
        <TextLink onPress={() => navigation.navigate('Termos')}>
          Termos de uso e privacidade
        </TextLink>
      </Card>
      <Button label="Sair" onPress={() => void logout()} />
    </Screen>
  );
}
