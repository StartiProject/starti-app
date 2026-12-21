import type { ReactNode } from 'react';
import { ImageBackground } from 'react-native';
import { styled } from 'styled-components/native';

const background = require('../../../assets/images/login-bg.png');

const ImageBackgroundStyle = styled(ImageBackground)`
  flex: 1;
  width: 100%;
  height: 100%;
  justify-content: center;
  align-items: center;
`;

export default function BackgroundImageContainer({ children }: { children?: ReactNode }) {
  return (
    <ImageBackgroundStyle source={background} resizeMode="cover">
      {children}
    </ImageBackgroundStyle>
  );
}
