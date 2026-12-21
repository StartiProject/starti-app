import { styled } from 'styled-components/native';

const ProgressBarContainerStyle = styled.View`
  width: 100%;
  height: 15px;
  background-color: ${(props) => props.theme.color.levels.background};
  border-radius: 35px;
  overflow: hidden;
  margin: 6px 0;
`;

const ProgressFillStyle = styled.View<{ progress: number }>`
  height: 100%;
  background-color: ${(props) => props.theme.color.levels.progressBar};
  width: ${({ progress }) => progress}%;
  opacity: ${({ progress }) => 0.4 + (progress / 100) * 0.6};
  border-radius: 35px;
`;

/** Barra de 0 a 100. Quanto mais cheia, mais forte a cor. */
const ProgressBar = ({ progress }: { progress: number }) => {
  const value = Math.max(0, Math.min(100, progress));
  return (
    <ProgressBarContainerStyle
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: value }}
    >
      <ProgressFillStyle progress={value} />
    </ProgressBarContainerStyle>
  );
};

export default ProgressBar;
