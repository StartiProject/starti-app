import { useSelector } from 'react-redux';
import type { RootState } from '../../redux/store';
import darkTheme from './dark-theme';
import lightTheme from './light-theme';

export default lightTheme;

export const useThemeSelector = () =>
  useSelector((state: RootState) => (state.theme === 'dark' ? darkTheme : lightTheme));
