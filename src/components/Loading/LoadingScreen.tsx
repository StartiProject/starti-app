import { View } from 'react-native';
import { useTheme } from 'styled-components/native';
import Loading from './Loading';

/** Tela inteira esperando dados, com o carregamento no centro. */
export default function LoadingScreen() {
  const theme = useTheme();
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.color.background,
      }}
    >
      <Loading size={60} />
    </View>
  );
}
