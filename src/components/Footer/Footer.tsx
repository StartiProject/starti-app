import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { styled } from 'styled-components/native';
import { TabPageEnum } from '../../domain/enums/tab-page.enum';
import TabItem, { type TabItemIcon } from './Itens/TabItem';

const FooterStyle = styled.View<{ $bottom: number }>`
  width: 100%;
  border-top-right-radius: 36px;
  border-top-left-radius: 36px;
  background-color: ${(props) => props.theme.color.primary};
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding: 10px 16px ${(props) => props.$bottom + 10}px;

  ${Platform.select({
    ios: `
      shadow-color: #000;
      shadow-offset: 0px 2px;
      shadow-opacity: 0.1;
      shadow-radius: 4px;
    `,
    android: `
      elevation: 20;
    `,
    default: `
      box-shadow: 0px -2px 4px rgba(0, 0, 0, 0.06);
    `,
  })}
`;

const ICONS: Record<string, TabItemIcon> = {
  [TabPageEnum.Levels]: 'stats',
  [TabPageEnum.Researchs]: 'search',
  [TabPageEnum.Home]: 'home',
  [TabPageEnum.Chat]: 'chat',
  [TabPageEnum.Profile]: 'profile',
};

/** Barra de abas do app. A aba ativa vem do estado da navegação, então acompanha links e o botão voltar. */
export default function Footer({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <FooterStyle accessibilityRole="tablist" $bottom={insets.bottom}>
      {state.routes.map((route, index) => {
        const activated = state.index === index;
        const onSelectedTab = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!activated && !event.defaultPrevented) navigation.navigate(route.name);
        };
        return (
          <TabItem
            key={route.key}
            description={route.name}
            icon={ICONS[route.name]}
            activated={activated}
            onSelectedTab={onSelectedTab}
          />
        );
      })}
    </FooterStyle>
  );
}
