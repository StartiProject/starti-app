import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { ThemeProvider } from 'styled-components/native';
import { useThemeSelector } from '../common/theme/default-theme';
import { useSession } from '../core/auth/SessionProvider';
import BackgroundImageContainer from '../components/BackgroundImage/BackgroundImageContainer';
import Footer from '../components/Footer/Footer';
import Loading from '../components/Loading/Loading';
import Nav from '../components/Nav/Nav';
import { TabPageEnum } from '../domain/enums/tab-page.enum';
import DiagnosticPage from '../pages/Diagnostic/Diagnostic';
import ForgotPasswordPage from '../pages/ForgotPassword/ForgotPassword';
import ChatPage from '../pages/Home/Chat';
import HomePage from '../pages/Home/Home';
import LevelsPage from '../pages/Home/Levels';
import ProfilePage from '../pages/Home/Profile';
import ResearchsPage from '../pages/Home/Researchs';
import LoginPage from '../pages/Login/Login';
import RegisterPage from '../pages/Register/Register';
import ResetPasswordPage from '../pages/ResetPassword/ResetPassword';
import TermsPage from '../pages/Terms/Terms';
import TermsUpdatePage from '../pages/TermsUpdate/TermsUpdate';
import { linkingFor } from './linking';
import type { RootStackParamList, TabParamList } from './navigation.types';

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

function Tabs() {
  const { user } = useSession();
  return (
    <Tab.Navigator
      screenOptions={{ header: () => <Nav name={user?.name ?? ''} /> }}
      tabBar={(props) => <Footer {...props} />}
      initialRouteName={TabPageEnum.Home}
    >
      <Tab.Screen name={TabPageEnum.Levels} component={LevelsPage} />
      <Tab.Screen name={TabPageEnum.Researchs} component={ResearchsPage} />
      <Tab.Screen name={TabPageEnum.Home} component={HomePage} />
      <Tab.Screen name={TabPageEnum.Chat} component={ChatPage} />
      <Tab.Screen name={TabPageEnum.Profile} component={ProfilePage} />
    </Tab.Navigator>
  );
}

/**
 * Telas por situação da sessão: sem sessão, login e cadastro; com termos pendentes, só o novo aceite (US-13);
 * logado, as abas e o diagnóstico. Um link para a área logada aberto sem sessão é retomado depois do login.
 */
export default function RouterView({ initialUrl }: { initialUrl?: string }) {
  const theme = useThemeSelector();
  const { status, user } = useSession();
  const base = theme.mode === 'dark' ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: theme.color.accent,
      background: theme.color.background,
      card: theme.color.primary,
      text: theme.color.font,
    },
  };

  return (
    <ThemeProvider theme={theme}>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      {status === 'restoring' ? (
        <BackgroundImageContainer>
          <View style={{ paddingTop: 50 }}>
            <Loading size={60} />
          </View>
        </BackgroundImageContainer>
      ) : (
        <NavigationContainer
          linking={linkingFor(initialUrl)}
          theme={navigationTheme}
          documentTitle={{ formatter: (options) => options?.title ?? 'StartTI' }}
        >
          <Stack.Navigator
            UNSTABLE_routeNamesChangeBehavior="lastUnhandled"
            screenOptions={{
              headerTintColor: theme.color.accent,
              headerTitleStyle: { fontFamily: 'Comfortaa-Bold', color: theme.color.font },
              headerStyle: { backgroundColor: theme.color.primary },
              contentStyle: { backgroundColor: theme.color.background },
              headerBackTitle: 'Voltar',
            }}
          >
            {status === 'anonymous' ? (
              <>
                <Stack.Screen
                  name="Entrar"
                  component={LoginPage}
                  options={{ headerShown: false, title: 'Entrar' }}
                />
                <Stack.Screen
                  name="Cadastro"
                  component={RegisterPage}
                  options={{ headerShown: false, title: 'Criar conta' }}
                />
              </>
            ) : user?.pendingTermsVersion ? (
              <Stack.Screen
                name="TermosAtualizados"
                component={TermsUpdatePage}
                options={{ headerShown: false, title: 'Os termos mudaram' }}
              />
            ) : (
              <>
                <Stack.Screen name="Abas" component={Tabs} options={{ headerShown: false }} />
                <Stack.Screen
                  name="Diagnostico"
                  component={DiagnosticPage}
                  options={{ title: 'Diagnóstico' }}
                />
              </>
            )}
            <Stack.Screen name="Termos" component={TermsPage} options={{ title: 'Termos' }} />
            {/* Fora das situações: o link do e-mail pode abrir com a pessoa logada (US-30). */}
            <Stack.Screen
              name="EsqueciSenha"
              component={ForgotPasswordPage}
              options={{ headerShown: false, title: 'Esqueci a senha' }}
            />
            <Stack.Screen
              name="RedefinirSenha"
              component={ResetPasswordPage}
              options={{ headerShown: false, title: 'Nova senha' }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      )}
    </ThemeProvider>
  );
}
