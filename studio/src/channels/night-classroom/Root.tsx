import { Composition, Folder, Still } from 'remotion';
import { lesson01 } from './lessons/lesson-01';
import { lesson01Custom } from './lessons/lesson-01-custom';
import { lesson02 } from './lessons/lesson-02';
import { lesson02Custom } from './lessons/lesson-02-custom';
import { lesson03 } from './lessons/lesson-03';
import { lesson03Custom } from './lessons/lesson-03-custom';
import { totalFrames } from './script/load';
import { Lesson01Short01 } from './shorts/Lesson01Shorts';
import { Lesson02Short01 } from './shorts/Lesson02Shorts';
import { Lesson03Short01 } from './shorts/Lesson03Shorts';
import { SHORT_END_SECONDS } from './shorts/ShortFrame';
import { END_HOLD_SECONDS, LEAD_IN_SECONDS, Lesson } from './templates/Lesson';
import { Lesson01Short01Thumb } from './thumbs/Lesson01ShortThumbs';
import { Lesson01Thumb } from './thumbs/Lesson01Thumb';
import { Lesson02Short01Thumb } from './thumbs/Lesson02ShortThumbs';
import { Lesson02Thumb } from './thumbs/Lesson02Thumb';
import { Lesson03Short01Thumb } from './thumbs/Lesson03ShortThumbs';
import { Lesson03Thumb } from './thumbs/Lesson03Thumb';

const FPS = 30;

// Props must be JSON-serializable, so each lesson gets a small wrapper that passes its data and
// custom scenes in code rather than through defaultProps. Shorts are 1080×1920 with
// totalFrames(id, FPS, SHORT_END_SECONDS * FPS). Thumbnails are Stills: 1280×720 for lessons,
// 1080×1920 for Shorts.
const Lesson01: React.FC = () => <Lesson lesson={lesson01} custom={lesson01Custom} />;
const Lesson02: React.FC = () => <Lesson lesson={lesson02} custom={lesson02Custom} />;
const Lesson03: React.FC = () => <Lesson lesson={lesson03} custom={lesson03Custom} />;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Lessons">
        <Composition id="Lesson01" component={Lesson01} durationInFrames={totalFrames('lesson-01', FPS, END_HOLD_SECONDS * FPS + Math.round(LEAD_IN_SECONDS * FPS))} fps={FPS} width={1920} height={1080} />
        <Composition id="Lesson02" component={Lesson02} durationInFrames={totalFrames('lesson-02', FPS, END_HOLD_SECONDS * FPS + Math.round(LEAD_IN_SECONDS * FPS))} fps={FPS} width={1920} height={1080} />
        <Composition id="Lesson03" component={Lesson03} durationInFrames={totalFrames('lesson-03', FPS, END_HOLD_SECONDS * FPS + Math.round(LEAD_IN_SECONDS * FPS))} fps={FPS} width={1920} height={1080} />
      </Folder>
      <Folder name="Shorts">
        <Composition id="Lesson01Short01" component={Lesson01Short01} durationInFrames={totalFrames('lesson-01-short-01', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
        <Composition id="Lesson02Short01" component={Lesson02Short01} durationInFrames={totalFrames('lesson-02-short-01', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
        <Composition id="Lesson03Short01" component={Lesson03Short01} durationInFrames={totalFrames('lesson-03-short-01', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
      </Folder>
      <Folder name="Thumbnails">
        <Still id="Lesson01Thumb" component={Lesson01Thumb} width={1280} height={720} />
        <Still id="Lesson01Short01Thumb" component={Lesson01Short01Thumb} width={1080} height={1920} />
        <Still id="Lesson02Thumb" component={Lesson02Thumb} width={1280} height={720} />
        <Still id="Lesson03Thumb" component={Lesson03Thumb} width={1280} height={720} />
        <Still id="Lesson02Short01Thumb" component={Lesson02Short01Thumb} width={1080} height={1920} />
        <Still id="Lesson03Short01Thumb" component={Lesson03Short01Thumb} width={1080} height={1920} />
      </Folder>
    </>
  );
};
