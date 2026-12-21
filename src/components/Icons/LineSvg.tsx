import { Defs, LinearGradient, Rect, Stop, Svg } from "react-native-svg";

export default () => (
    <Svg width="60" height="2" viewBox="0 0 60 2">
        <Defs>
            <LinearGradient id="line_grad" x1="0" y1="0" x2="60" y2="0" gradientUnits="userSpaceOnUse">
                <Stop stopColor="#79D9FC" />
                <Stop offset="0.5" stopColor="#72D9ED" />
                <Stop offset="1" stopColor="#68D9D6" />
            </LinearGradient>
        </Defs>
        <Rect width="60" height="2" rx="1" fill="url(#line_grad)" />
    </Svg>
);
