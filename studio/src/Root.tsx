import { Folder } from 'remotion';
import { RemotionRoot as NightClassroomRoot } from './channels/night-classroom/Root';
import { RemotionRoot as V8developingRoot } from './channels/v8developing/Root';

// One Remotion project for both channels. Each channel keeps its own Root (copied as-is from
// its old project), wrapped in a channel folder so their inner folder names ("Shorts",
// "Thumbnails") don't clash. Composition ids are global and must stay unique across channels.
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="V8developing">
        <V8developingRoot />
      </Folder>
      <Folder name="NightClassroom">
        <NightClassroomRoot />
      </Folder>
    </>
  );
};
