import type { PropsWithChildren } from 'react';
import React from 'react';
import type { ViewStyle } from 'react-native';
import { Animated, Easing } from 'react-native';
import styled from 'styled-components/native';
import LoadingSvg from '../Icons/LoadingSvg';

type SpinnerViewStyle = PropsWithChildren<{
    style?: ViewStyle,
    duration?: number,
    loops?: number,
    size?: number;
}>;

const LoadingImageStyle = styled(LoadingSvg)`
`;

const SpinnerViewStyle: React.FC<SpinnerViewStyle> = (props) => {
    console.log(`props`, props);

    const spinValue = new Animated.Value(0);

    Animated.timing(
        spinValue,
        {
            toValue: props.loops || 3,
            duration: props.duration || 3000,
            easing: Easing.linear,
            useNativeDriver: true
        }
    ).start()

    const spin = spinValue.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg']
    });    

    return (
        <Animated.View
            style={{
                transform: [{ rotate: spin }]
            }}>
            {props.children}
            <LoadingImageStyle style={props.style} height={props.size || 40} width={props.size || 40} />
        </Animated.View>
    );
};


export default (props: SpinnerViewStyle) => {
    return <SpinnerViewStyle {...props} />;
};

