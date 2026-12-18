import { useCurrentFrame, useVideoConfig } from 'remotion';
import { colors, enter } from '../theme';
import { activeCues, Cue, cueWeight, Expression, isPressingKeys, mix, Point, typedChars } from './cues';
import { rig } from './layout';

/** Placeholder look. The real character design replaces these. */
const look = {
  skin: '#F1C9A5',
  skinShade: '#DDAE88',
  hair: '#2A2140',
  hoodie: '#3B6FE0',
  hoodieShade: '#2C56B5',
  glasses: colors.human,
  desk: '#1A2346',
  deskTop: '#24305C',
  key: '#3A4778',
  keyLit: colors.ai,
};

/** Two-bone arm: returns the elbow and the (reachable) hand position. Elbow bends downward. */
const solveArm = (s: Point, target: Point, a: number, b: number): { elbow: Point; hand: Point } => {
  const dx = target.x - s.x;
  const dy = target.y - s.y;
  const d = Math.min(Math.max(Math.hypot(dx, dy), Math.abs(a - b) + 0.01), a + b - 0.01);
  const base = Math.atan2(dy, dx);
  const bend = Math.acos(Math.min(1, Math.max(-1, (a * a + d * d - b * b) / (2 * a * d))));
  const options = [base + bend, base - bend].map((ang) => ({ x: s.x + a * Math.cos(ang), y: s.y + a * Math.sin(ang) }));
  const elbow = options[0].y >= options[1].y ? options[0] : options[1];
  return { elbow, hand: { x: s.x + d * Math.cos(base), y: s.y + d * Math.sin(base) } };
};

/** A mouth openness between 0 and 1 that looks like speech: syllable rhythm with short closures. */
const speech = (frame: number) => {
  const v = 0.55 * Math.sin(frame * 0.95) + 0.35 * Math.sin(frame * 1.73 + 1.3) + 0.25 * Math.sin(frame * 0.41 + 0.7);
  return Math.max(0, Math.min(1, v * 0.8 + 0.35));
};

type Props = { cues: Cue[]; enterAt?: number };

export const Avatar: React.FC<Props> = ({ cues, enterAt = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, enterAt, 18);

  const { cx, headY, headR, shoulderY, shoulderHalf, upperArm, forearm, keyboard } = rig;
  const sL: Point = { x: cx - shoulderHalf, y: shoulderY };
  const sR: Point = { x: cx + shoulderHalf, y: shoulderY };

  // Resting hands sit on the desk either side of the keyboard.
  let handL: Point = { x: keyboard.x + 10, y: keyboard.y + 30 };
  let handR: Point = { x: keyboard.x + keyboard.width - 10, y: keyboard.y + 30 };
  let look2: Point = { x: 0, y: 0 };
  let headTilt = 0;
  let headDrop = 0;
  let pointing = 0;
  let beamTarget: Point | null = null;

  // Pointing: the left arm (screen side) reaches toward the target.
  for (const c of activeCues(cues, 'point', frame)) {
    const w = cueWeight(c, frame, 10);
    const dir = Math.atan2(c.target.y - sL.y, c.target.x - sL.x);
    const reach = upperArm + forearm - 4;
    handL = mix(handL, { x: sL.x + reach * Math.cos(dir), y: sL.y + reach * Math.sin(dir) }, w);
    const len = Math.hypot(c.target.x - cx, c.target.y - headY);
    look2 = mix(look2, { x: ((c.target.x - cx) / len) * 9, y: ((c.target.y - headY) / len) * 9 }, w);
    headTilt += -7 * w;
    if (w > pointing) beamTarget = c.target;
    pointing = Math.max(pointing, w);
  }

  // Typing: both hands move onto the keys and tap alternately while characters appear.
  let litKey = -1;
  for (const c of activeCues(cues, 'type', frame)) {
    const w = cueWeight(c, frame, 6);
    const pressing = isPressingKeys(c, frame);
    const tap = pressing ? Math.abs(Math.sin(frame * 0.52)) : 0;
    const tap2 = pressing ? Math.abs(Math.cos(frame * 0.52)) : 0;
    handL = mix(handL, { x: keyboard.x + 70, y: keyboard.y + 8 - 12 * tap }, w);
    handR = mix(handR, { x: keyboard.x + keyboard.width - 70, y: keyboard.y + 8 - 12 * tap2 }, w);
    look2 = mix(look2, { x: 0, y: 8 }, w);
    headDrop += 8 * w;
    if (pressing) litKey = (typedChars(c, frame) * 7 + 3) % 30;
  }

  // Waving: the right arm goes up beside the head and swings.
  for (const c of activeCues(cues, 'wave', frame)) {
    const w = cueWeight(c, frame, 8);
    const swing = Math.sin((frame - c.start) * 0.45) * 26;
    handR = mix(handR, { x: sR.x + 70 + swing, y: shoulderY - 150 }, w);
  }

  // Expressions.
  let expression: Expression = 'neutral';
  let hop = 0;
  for (const c of activeCues(cues, 'express', frame)) {
    expression = c.expression;
    if (c.expression === 'surprised') {
      const t = (frame - c.start) / 10;
      hop = t >= 0 && t <= 1 ? Math.sin(Math.PI * t) * 14 : 0;
    }
  }

  const talk = activeCues(cues, 'talk', frame)[0];
  const open = !talk ? 0 : talk.mouth ? (talk.mouth[frame - talk.start] ?? 0) : speech(frame);

  // Idle life: breathing and blinking.
  const breathe = Math.sin(frame / 22) * 3;
  const blinkPhase = (frame + 17) % 96;
  const blink = blinkPhase < 4 ? Math.abs(blinkPhase - 2) / 2 : 1;

  const bodyY = -hop + breathe * 0.4;
  const armL = solveArm({ x: sL.x, y: sL.y + bodyY }, handL, upperArm, forearm);
  const armR = solveArm({ x: sR.x, y: sR.y + bodyY }, handR, upperArm, forearm);

  const eyeRy = (expression === 'surprised' ? 19 : 15) * blink;
  const browLift = expression === 'surprised' ? -10 : 0;
  const headCy = headY + bodyY + headDrop;

  const mouth = (() => {
    const my = headCy + 52;
    if (open > 0.02) {
      const w = expression === 'surprised' ? 20 : 26;
      return <ellipse cx={cx} cy={my} rx={w - open * 4} ry={3 + open * 15} fill="#5A2338" />;
    }
    if (expression === 'surprised') return <ellipse cx={cx} cy={my + 2} rx={11} ry={14} fill="#5A2338" />;
    if (expression === 'happy')
      return <path d={`M ${cx - 30} ${my - 6} Q ${cx} ${my + 26} ${cx + 30} ${my - 6} Z`} fill="#5A2338" />;
    return <path d={`M ${cx - 22} ${my} Q ${cx} ${my + 10} ${cx + 22} ${my}`} stroke="#5A2338" strokeWidth={6} fill="none" strokeLinecap="round" />;
  })();

  const arm = (s: Point, a: { elbow: Point; hand: Point }, withFinger: number) => {
    const fx = a.hand.x - a.elbow.x;
    const fy = a.hand.y - a.elbow.y;
    const fl = Math.hypot(fx, fy) || 1;
    return (
      <g>
        <path
          d={`M ${s.x} ${s.y + bodyY} L ${a.elbow.x} ${a.elbow.y} L ${a.hand.x} ${a.hand.y}`}
          stroke={look.hoodie}
          strokeWidth={36}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        {withFinger > 0.05 ? (
          <line
            x1={a.hand.x}
            y1={a.hand.y}
            x2={a.hand.x + (fx / fl) * 34 * withFinger}
            y2={a.hand.y + (fy / fl) * 34 * withFinger}
            stroke={look.skin}
            strokeWidth={11}
            strokeLinecap="round"
          />
        ) : null}
        <circle cx={a.hand.x} cy={a.hand.y} r={19} fill={look.skin} stroke={look.skinShade} strokeWidth={3} />
      </g>
    );
  };

  const keys = Array.from({ length: 30 }, (_, i) => {
    const row = Math.floor(i / 10);
    const col = i % 10;
    const kw = (keyboard.width - 22) / 10;
    return (
      <rect
        key={i}
        x={keyboard.x + 11 + col * kw + row * 4}
        y={keyboard.y + 5 + row * 9}
        width={kw - 4}
        height={6}
        rx={2}
        fill={i === litKey ? look.keyLit : look.key}
      />
    );
  });

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{ position: 'absolute', inset: 0, opacity: p, translate: `0px ${(1 - p) * 40}px` }}
    >
      {/* Body */}
      <g>
        <path
          d={`M ${cx - shoulderHalf - 24} ${shoulderY + 10 + bodyY}
              Q ${cx - shoulderHalf - 10} ${shoulderY - 30 + bodyY} ${cx} ${shoulderY - 34 + bodyY}
              Q ${cx + shoulderHalf + 10} ${shoulderY - 30 + bodyY} ${cx + shoulderHalf + 24} ${shoulderY + 10 + bodyY}
              L ${cx + shoulderHalf + 50} 860 L ${cx - shoulderHalf - 50} 860 Z`}
          fill={look.hoodie}
        />
        <path d={`M ${cx - 40} ${shoulderY - 30 + bodyY} Q ${cx} ${shoulderY + 20 + bodyY} ${cx + 40} ${shoulderY - 30 + bodyY}`} fill={look.hoodieShade} />
        <line x1={cx - 16} y1={shoulderY - 4 + bodyY} x2={cx - 20} y2={shoulderY + 60 + bodyY} stroke="#DCE6FF" strokeWidth={5} strokeLinecap="round" />
        <line x1={cx + 16} y1={shoulderY - 4 + bodyY} x2={cx + 20} y2={shoulderY + 60 + bodyY} stroke="#DCE6FF" strokeWidth={5} strokeLinecap="round" />
      </g>

      {/* Head */}
      <g transform={`rotate(${headTilt} ${cx} ${headCy + 60})`}>
        <rect x={cx - 22} y={headCy + headR - 30} width={44} height={60} fill={look.skinShade} />
        <circle cx={cx} cy={headCy} r={headR} fill={look.skin} />
        <circle cx={cx - headR + 4} cy={headCy + 8} r={16} fill={look.skinShade} />
        <circle cx={cx + headR - 4} cy={headCy + 8} r={16} fill={look.skinShade} />
        {/* Hair */}
        <path
          d={`M ${cx - headR + 2} ${headCy - 10}
              Q ${cx - headR + 10} ${headCy - headR - 30} ${cx + 10} ${headCy - headR - 14}
              Q ${cx + headR + 10} ${headCy - headR} ${cx + headR - 2} ${headCy - 14}
              Q ${cx + 30} ${headCy - 52} ${cx - 10} ${headCy - 46}
              Q ${cx - 50} ${headCy - 40} ${cx - headR + 2} ${headCy - 10} Z`}
          fill={look.hair}
        />
        {/* Brows */}
        <path d={`M ${cx - 56} ${headCy - 34 + browLift} Q ${cx - 36} ${headCy - 44 + browLift} ${cx - 16} ${headCy - 36 + browLift}`} stroke={look.hair} strokeWidth={7} fill="none" strokeLinecap="round" />
        <path d={`M ${cx + 16} ${headCy - 36 + browLift} Q ${cx + 36} ${headCy - 44 + browLift} ${cx + 56} ${headCy - 34 + browLift}`} stroke={look.hair} strokeWidth={7} fill="none" strokeLinecap="round" />
        {/* Eyes */}
        {[-36, 36].map((ox) => (
          <g key={ox}>
            <ellipse cx={cx + ox} cy={headCy - 4} rx={17} ry={eyeRy} fill="#FFFFFF" />
            {blink > 0.4 ? <circle cx={cx + ox + look2.x} cy={headCy - 4 + look2.y} r={8} fill="#1B1530" /> : null}
            <rect x={cx + ox - 28} y={headCy - 28} width={56} height={46} rx={16} fill="none" stroke={look.glasses} strokeWidth={5} />
          </g>
        ))}
        <line x1={cx - 8} y1={headCy - 8} x2={cx + 8} y2={headCy - 8} stroke={look.glasses} strokeWidth={5} />
        {expression === 'happy' ? (
          <>
            <circle cx={cx - 62} cy={headCy + 34} r={12} fill="#F29B9B" opacity={0.5} />
            <circle cx={cx + 62} cy={headCy + 34} r={12} fill="#F29B9B" opacity={0.5} />
          </>
        ) : null}
        {mouth}
      </g>

      {/* Desk and keyboard */}
      <path d={`M 1270 ${rig.deskTop - 34} L 1810 ${rig.deskTop - 34} L 1840 ${rig.deskTop + 18} L 1240 ${rig.deskTop + 18} Z`} fill={look.deskTop} />
      <rect x={1240} y={rig.deskTop + 18} width={600} height={260} fill={look.desk} />
      <rect x={keyboard.x} y={keyboard.y} width={keyboard.width} height={keyboard.height} rx={6} fill="#141B38" stroke={colors.line} strokeWidth={2} />
      {keys}

      {/* Arms on top */}
      {arm(sR, armR, 0)}
      {arm(sL, armL, pointing)}

      {/* Pointer beam: a dotted line from the fingertip to the exact target. */}
      {beamTarget && pointing > 0.05
        ? (() => {
            const fx = armL.hand.x - armL.elbow.x;
            const fy = armL.hand.y - armL.elbow.y;
            const fl = Math.hypot(fx, fy) || 1;
            const tip = { x: armL.hand.x + (fx / fl) * 40, y: armL.hand.y + (fy / fl) * 40 };
            const end = mix(tip, beamTarget, pointing);
            return (
              <g opacity={pointing}>
                <line x1={tip.x} y1={tip.y} x2={end.x} y2={end.y} stroke={colors.human} strokeWidth={5} strokeDasharray="2 14" strokeDashoffset={-frame * 1.5} strokeLinecap="round" />
                <circle cx={end.x} cy={end.y} r={9 + Math.sin(frame * 0.3) * 2} fill={colors.human} />
              </g>
            );
          })()
        : null}
    </svg>
  );
};
