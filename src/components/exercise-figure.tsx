import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, Line, Path, Rect } from 'react-native-svg';

import { FIGURE_MOVES, type FigureMoveId } from '@/data/figure-moves';
import { useTheme } from '@/hooks/use-theme';
import { drawFigure } from '@/lib/figure-draw';

/** Our own animated trainer: loops one exercise smoothly, drawn in the app's style. */
export function ExerciseFigure({ move: id }: { move: FigureMoveId }) {
  const theme = useTheme();
  const [time, setTime] = useState(0);

  useEffect(() => {
    let frame = 0;
    const start = Date.now();
    const tick = () => {
      setTime((Date.now() - start) / 1000);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const shapes = drawFigure(FIGURE_MOVES[id], time, { accent: theme.accent, floor: theme.glassBorder });

  return (
    <View style={styles.wrap}>
      {/* viewBox starts above 0 so arms raised overhead never get cut off. */}
      <Svg viewBox="0 -14 200 200" width="100%" height="100%">
        {shapes.map((sh, i) => {
          switch (sh.t) {
            case 'line':
              return (
                <Line
                  key={i}
                  x1={sh.a[0]}
                  y1={sh.a[1]}
                  x2={sh.b[0]}
                  y2={sh.b[1]}
                  stroke={sh.color}
                  strokeWidth={sh.width}
                  strokeLinecap="round"
                />
              );
            case 'circle':
              return <Circle key={i} cx={sh.at[0]} cy={sh.at[1]} r={sh.r} fill={sh.color} />;
            case 'ellipse':
              return <Ellipse key={i} cx={sh.at[0]} cy={sh.at[1]} rx={sh.rx} ry={sh.ry} fill={sh.color} />;
            case 'rect':
              return <Rect key={i} x={sh.x} y={sh.y} width={sh.w} height={sh.h} rx={3} fill={sh.color} />;
            case 'path':
              return (
                <Path key={i} d={sh.d} stroke={sh.color} strokeWidth={sh.width} strokeLinecap="round" fill="none" />
              );
          }
        })}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', aspectRatio: 1 },
});
