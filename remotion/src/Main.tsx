import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';

export const Main = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 30], [0, 1], {extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#111827',
        color: 'white',
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: 'sans-serif',
        fontSize: 120,
      }}
    >
      <div style={{opacity}}>Hello, Remotion</div>
    </AbsoluteFill>
  );
};
