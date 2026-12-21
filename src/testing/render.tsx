import { render } from '@testing-library/react-native';
import StarterView from '../starter/StarterView';

/**
 * Sobe o app inteiro (navegação, Redux e sessão reais) aberto num endereço, como um link `startti://`.
 * Só a API é simulada.
 */
export function renderApp(path: string) {
  return render(<StarterView initialUrl={`startti://${path.replace(/^\//, '')}`} />);
}
