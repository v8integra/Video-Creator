import { CONSOLE } from '../lessons/lesson-03-real';
import { colors, fonts } from '../theme';
import { ShortCover } from './ShortCover';

/** Short 1 · "First program, no install": headline and the Console with Hello, world. */
export const Lesson03Short01Thumb: React.FC = () => (
  <ShortCover lesson={3}>
    <div style={{ fontSize: 96, fontWeight: 700, lineHeight: 1.05, letterSpacing: '-0.03em' }}>
      FIRST PROGRAM
      <br />
      <span style={{ color: colors.action }}>NO INSTALL</span>
    </div>
    <div style={{ width: 900, borderRadius: 24, background: colors.bgDeep, border: `3px solid ${colors.line}`, padding: '34px 36px', textAlign: 'left', fontFamily: fonts.mono, fontSize: 44, lineHeight: 1.5, boxShadow: '0 30px 70px rgba(0,0,0,0.55)' }}>
      <div style={{ fontFamily: fonts.sans, fontSize: 24, fontWeight: 700, letterSpacing: '0.14em', color: colors.muted }}>BROWSER CONSOLE</div>
      <div>
        <span style={{ color: colors.concept }}>&gt; </span>
        <span style={{ color: '#93C5FD' }}>console.log(</span>
        <span style={{ color: '#FCD34D' }}>&quot;Hello, world&quot;</span>)
      </div>
      <div style={{ color: colors.action, fontWeight: 700, fontSize: 64, paddingLeft: 40 }}>{CONSOLE[0].out}</div>
    </div>
  </ShortCover>
);
