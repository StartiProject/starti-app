import { useEffect, useState } from 'react';
import { Animated, Easing } from 'react-native';
import LoadingSvg from '../Icons/LoadingSvg';

interface ISpinnerProps {
  size?: number;
  /** Duração de uma volta, em milissegundos. */
  duration?: number;
}

/** O anel colorido do app girando sem parar, até a tela trocar. */
export default function Loading({ size = 40, duration = 1200 }: ISpinnerProps) {
  const [spin] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    animation.start();
    return () => animation.stop();
  }, [spin, duration]);

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <Animated.View
      accessibilityRole="progressbar"
      accessibilityLabel="Carregando"
      style={{ transform: [{ rotate }] }}
    >
      <LoadingSvg height={size} width={size} />
    </Animated.View>
  );
}
