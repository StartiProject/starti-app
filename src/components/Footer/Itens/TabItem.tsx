import { Pressable, View } from 'react-native';
import { styled, useTheme } from 'styled-components/native';
import TabIconSvg from '../../Icons/TabIconSvg';
import Label from '../../Label/Label';

const defaultTabItemDimensions = '36px';

const TabItemStyle = styled(Pressable)`
  flex: 1;
  min-height: 56px;
  align-items: center;
  justify-content: center;
`;

const WrapperStyle = styled.View`
  height: ${defaultTabItemDimensions};
  width: ${defaultTabItemDimensions};
  border-radius: 25px;
  align-items: center;
  justify-content: center;
`;

const TabItemSelectedFlagStyle = styled.View`
  background-color: ${(props) => props.theme.color.emphasis};
  border-radius: 25px;
  height: 5px;
`;

export default function TabItem(props: ITabItemProps) {
  const theme = useTheme();

  return (
    <TabItemStyle
      accessibilityRole="tab"
      accessibilityLabel={props.description}
      accessibilityState={{ selected: props.activated }}
      onPress={props.onSelectedTab}
    >
      <WrapperStyle>
        <TabIconSvg name={props.icon} fill={theme.color.font} width={20} height={20} />
      </WrapperStyle>
      <View>
        <Label size={11} bold={props.activated}>
          {props.description}
        </Label>
        {props.activated && <TabItemSelectedFlagStyle />}
      </View>
    </TabItemStyle>
  );
}

interface ITabItemProps {
  description: string;
  icon: TabItemIcon;
  onSelectedTab(): void;
  activated?: boolean;
}

export type TabItemIcon = 'stats' | 'search' | 'home' | 'chat' | 'profile';
