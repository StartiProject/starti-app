import { View } from "react-native";
import styled from "styled-components/native";
import { useThemeSelector } from "../../../common/theme/default-theme";
import IDefaultLayoutSettings from "../../../domain/interfaces/IDefaultLayoutSettings.interface";
import Label from "../../Label/Label";
import TabIconSvg from "../../Icons/TabIconSvg";

const defaultTabItemDimensions = '36px';

const TabItemStyle = styled.View<IDefaultLayoutSettings>`
    background-color: ${props => props.theme.color.primary};
    width: 15%;
    height: ${defaultTabItemDimensions};
    align-items: center;
`
const WrapperStyle = styled.View<ITabItemWrapperStyleProps>`
    background-color: 'transparent';
    height: ${defaultTabItemDimensions};
    width:  ${defaultTabItemDimensions};
    border-radius: 25px;
    align-items: center;
    justify-content: center;
`

const TabItemSelectedFlagStyle = styled.View`
    background-color: ${props => props.theme.color.emphasis};
    border-radius: 25px;
    height: 5px;
`

export default function TabItem(props: ITabItemProps) {
    const theme = useThemeSelector();

    return (
        <TabItemStyle onTouchEnd={() => props.onSelectedTab()}>
            <WrapperStyle activated={props.activated}>
                <TabIconSvg name={props.icon} fill={theme.color.font} width={20} height={20} />
            </WrapperStyle>
            <View>
                <Label>{props.description}</Label>
                {props.activated && <TabItemSelectedFlagStyle />}
            </View>
        </TabItemStyle>
    );
}

interface ITabItemWrapperStyleProps extends IDefaultLayoutSettings {
    activated?: boolean;
}

interface ITabItemProps {
    description: string;
    icon: TabItemIcon;
    onSelectedTab: Function;
    activated?: boolean;
}

type TabItemIcon = 'stats' | 'search' | 'home' | 'chat' | 'profile';
