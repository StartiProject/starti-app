import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { styled, useTheme } from 'styled-components/native';
import LogoSvg from '../Icons/LogoSvg';
import Label from '../Label/Label';

const NavStyle = styled.View<{ $top: number }>`
  width: 100%;
  background-color: ${(props) => props.theme.color.primary};
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding: ${(props) => props.$top + 16}px 20px 16px;
  border-bottom-left-radius: 20px;
  border-bottom-right-radius: 20px;

  ${Platform.select({
    ios: `
      shadow-color: #000;
      shadow-offset: 0px 2px;
      shadow-opacity: 0.1;
      shadow-radius: 4px;
    `,
    android: `
      elevation: 10;
    `,
    default: `
      box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.08);
    `,
  })}
`;

/** Barra do topo das abas: o logo e o nome de quem está logado. */
const Nav = ({ name }: { name: string }) => {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  return (
    <NavStyle $top={insets.top}>
      <LogoSvg width={70} color={theme.color.font} />
      <Label size={14} bold>
        {name}
      </Label>
    </NavStyle>
  );
};

export default Nav;
