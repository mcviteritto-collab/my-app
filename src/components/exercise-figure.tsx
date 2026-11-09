import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, Line } from 'react-native-svg';

import { FIGURE_MOVES, type FigureMoveId } from '@/data/figure-moves';
import { useTheme } from '@/hooks/use-theme';
import { GROUND_Y, poseAt, skeleton, type Pt } from '@/lib/figure';

/** Figure colors: lime shirt and shoes (our brand), light skin tone, grey shorts; far-side limbs darker for depth. */
const SKIN = '#F2F2F2';
const SKIN_FAR = '#8C8C8C';
const SHORTS = '#6B6B6B';
const SHORTS_FAR = '#454545';
const SHOE_FAR = '#7E9A22';

/** Our own animated trainer: loops one exercise smoothly, drawn in the app's style. */
export function ExerciseFigure({ move: id }: { move: FigureMoveId }) {
  const theme = useTheme();
  const move = FIGURE_MOVES[id];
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

  const s = skeleton(move, poseAt(move, time));
  const front = move.view === 'front';
  const bone = (a: Pt, b: Pt, color: string, width: number, key: string) => (
    <Line key={key} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={width} strokeLinecap="round" />
  );
  // Near side = the figure's left in side view (closest to the viewer); both look alike in front view.
  const leg = (side: 'l' | 'r', far: boolean) => {
    const j = s[side];
    return [
      bone(j.hip, j.knee, far ? SHORTS_FAR : SHORTS, 13, `${side}-thigh`),
      bone(j.knee, j.ankle, far ? SKIN_FAR : SKIN, 11, `${side}-shin`),
      bone(j.ankle, j.toe, far ? SHOE_FAR : theme.accent, 7, `${side}-foot`),
    ];
  };
  const arm = (side: 'l' | 'r', far: boolean) => {
    const j = s[side];
    return [
      bone(j.shoulder, j.elbow, far ? SKIN_FAR : SKIN, 9, `${side}-upper`),
      bone(j.elbow, j.hand, far ? SKIN_FAR : SKIN, 8, `${side}-fore`),
    ];
  };

  return (
    <View style={styles.wrap}>
      {/* viewBox starts above 0 so arms raised overhead never get cut off. */}
      <Svg viewBox="0 -14 200 200" width="100%" height="100%">
        <Line x1={12} y1={GROUND_Y + 3} x2={188} y2={GROUND_Y + 3} stroke={theme.glassBorder} strokeWidth={2} />
        <Ellipse cx={s.hip[0]} cy={GROUND_Y + 3} rx={front ? 34 : 44} ry={4} fill="rgba(198,244,50,0.10)" />

        {front ? (
          <>
            {leg('l', false)}
            {leg('r', false)}
            {bone(s.l.hip, s.r.hip, SHORTS, 14, 'hips')}
            {bone(s.hip, s.neck, theme.accent, 26, 'torso')}
            {bone(s.l.shoulder, s.r.shoulder, theme.accent, 12, 'shoulders')}
            {arm('l', false)}
            {arm('r', false)}
          </>
        ) : (
          <>
            {arm('r', true)}
            {leg('r', true)}
            {bone(s.hip, s.neck, theme.accent, 18, 'torso')}
            {leg('l', false)}
            {arm('l', false)}
          </>
        )}
        <Circle cx={s.head[0]} cy={s.head[1]} r={11} fill={SKIN} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', aspectRatio: 1 },
});
