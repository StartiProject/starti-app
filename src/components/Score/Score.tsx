import { View } from 'react-native';
import { useTheme } from 'styled-components/native';
import type { DimensionScore } from '../../core/diagnostic/types';
import Label from '../Label/Label';
import ProgressBar from '../ProgressBar/ProgressBar';

/** Uma barra por dimensão, com o valor também em texto (não só na cor da barra). */
const Score = ({ list }: { list: DimensionScore[] }) => {
  const theme = useTheme();
  return (
    <View style={{ gap: 10 }}>
      {list.map((item) => (
        <View key={item.id} accessible accessibilityLabel={`${item.name}: ${item.score} de 100`}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Label size={15} bold>
              {item.name}
            </Label>
            <Label size={15} color={theme.color.muted}>
              {item.score} de 100
            </Label>
          </View>
          <ProgressBar progress={item.score} />
        </View>
      ))}
    </View>
  );
};

export default Score;
