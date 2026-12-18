import { Composition, Folder, Still } from 'remotion';
import { SHORT_END_SECONDS } from './shorts/ShortFrame';
import { Short01, Short02, Short03, Short04, Short05, Short06, Short07, Short08, Short09 } from './shorts/Shorts';
import { totalFrames } from './script/load';
import { Audition, AUDITION_SECONDS, Showcase } from './Showcase';
import { Thumb01 } from './thumbs/Thumb01';
import { Thumb02 } from './thumbs/Thumb02';
import { Thumb03 } from './thumbs/Thumb03';
import { Thumb04 } from './thumbs/Thumb04';
import { Thumb05 } from './thumbs/Thumb05';
import { Thumb06 } from './thumbs/Thumb06';
import { Thumb07 } from './thumbs/Thumb07';
import { Thumb08 } from './thumbs/Thumb08';
import { Thumb09 } from './thumbs/Thumb09';
import { Thumb10 } from './thumbs/Thumb10';
import { Thumb11 } from './thumbs/Thumb11';
import { Thumb12 } from './thumbs/Thumb12';
import { Thumb13 } from './thumbs/Thumb13';
import { Thumb14 } from './thumbs/Thumb14';
import { Thumb15 } from './thumbs/Thumb15';
import { Thumb16 } from './thumbs/Thumb16';
import { ThumbB01S01, ThumbB01S02, ThumbB02S01, ThumbB02S02, ThumbB03S01, ThumbB03S02, ThumbS09, ThumbS10, ThumbS11, ThumbS12, ThumbS13, ThumbS14, ThumbS15, ThumbS16, ThumbS17, ThumbS18, ThumbS19, ThumbS20, ThumbS21, ThumbS22, ThumbS23, ThumbS24, ThumbS25, ThumbS26, ThumbS27, ThumbS28, ThumbS29, ThumbS30, ThumbS31, ThumbS32, ThumbS33, ThumbS34, ThumbS35, ThumbS36, ThumbS37, ThumbS38, ThumbS39, ThumbS40, ThumbS41, ThumbSMCP1, ThumbSMCP2, ThumbSEvals1, ThumbSEvals2, ThumbSCC1, ThumbSCC2, ThumbSAgents1, ThumbSAgents2 } from './thumbs/ShortThumbs';
import { ThumbB00 } from './thumbs/ThumbB00';
import { ThumbV01b, ThumbV02b, ThumbV03b, ThumbV06b, ThumbVB00b } from './thumbs/ThumbVariants';
import { ThumbB01 } from './thumbs/ThumbB01';
import { ThumbB02 } from './thumbs/ThumbB02';
import { ThumbB03 } from './thumbs/ThumbB03';
import { Build00Short01, Build00Short02 } from './shorts/Build00Shorts';
import { Build01Short01, Build01Short02 } from './shorts/Build01Shorts';
import { Build02Short01, Build02Short02 } from './shorts/Build02Shorts';
import { Build03Short01, Build03Short02 } from './shorts/Build03Shorts';
import { Video01 } from './videos/Video01';
import { Video02 } from './videos/Video02';
import { Video03 } from './videos/Video03';
import { Video04 } from './videos/Video04';
import { Video05 } from './videos/Video05';
import { Video06 } from './videos/Video06';
import { Video07 } from './videos/Video07';
import { Video08 } from './videos/Video08';
import { Video09 } from './videos/Video09';
import { Video10 } from './videos/Video10';
import { Video11 } from './videos/Video11';
import { Video12 } from './videos/Video12';
import { Video13 } from './videos/Video13';
import { Video14 } from './videos/Video14';
import { Video15 } from './videos/Video15';
import { Video16 } from './videos/Video16';
import { Short10, Short11, Short12 } from './shorts/Video05Shorts';
import { Short13, Short14 } from './shorts/Video06Shorts';
import { Short15, Short16, Short17 } from './shorts/Video07Shorts';
import { Short18, Short19 } from './shorts/Video08Shorts';
import { Short20, Short21, Short22 } from './shorts/Video09Shorts';
import { Short23, Short24 } from './shorts/Video10Shorts';
import { Short25, Short26, Short27 } from './shorts/Video11Shorts';
import { Short28, Short29, Short30 } from './shorts/Video12Shorts';
import { Short31, Short32 } from './shorts/Video13Shorts';
import { Short33, Short34, Short35 } from './shorts/Video14Shorts';
import { Short36, Short37 } from './shorts/Video15Shorts';
import { Short38, Short39, Short40 } from './shorts/Video16Shorts';
import { Short41 } from './shorts/PromoShorts';
import { Build00 } from './videos/Build00';
import { BuildTest } from './videos/BuildTest';
import { BuildSample } from './videos/BuildSample';
import { BuildRec } from './videos/BuildRec';
import { BuildRec2, BuildRec2Header } from './videos/BuildRec2';
import { Build01 } from './videos/Build01';
import { Build02 } from './videos/Build02';
import { Build03 } from './videos/Build03';
import { VideoMCP } from './videos/vMCP/VideoMCP';
import { ShortMCP1, ShortMCP2 } from './shorts/MCPShorts';
import { ShortEvals1, ShortEvals2 } from './shorts/EvalsShorts';
import { ThumbMCP, ThumbMCPb } from './thumbs/ThumbMCP';
import { VideoEvals } from './videos/vEvals/VideoEvals';
import { ThumbEvalsA, ThumbEvalsB, ThumbEvalsC } from './thumbs/ThumbEvals';
import { VideoClaudeCode } from './videos/vClaudeCode/VideoClaudeCode';
import { ThumbClaudeCodeA, ThumbClaudeCodeB, ThumbClaudeCodeC } from './thumbs/ThumbClaudeCode';
import { ShortCC1, ShortCC2 } from './shorts/ClaudeCodeShorts';
import { VideoAgents } from './videos/vAgents/VideoAgents';
import { ShortAgents1, ShortAgents2 } from './shorts/AgentsShorts';
import { ThumbAgentsA, ThumbAgentsB, ThumbAgentsC } from './thumbs/ThumbAgents';
import { AVATAR_PROTOTYPE_FRAMES, AvatarPrototype } from './avatar/AvatarPrototype';

const FPS = 30;
const OUTRO_HOLD = 10 * FPS;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="BuildAlongs">
        <Composition
          id="Build00"
          component={Build00}
          durationInFrames={totalFrames('build-00', FPS, OUTRO_HOLD)}
          fps={FPS}
          width={1920}
          height={1080}
          defaultProps={{ channelName: 'V8developing' }}
        />
        <Composition
          id="BuildTest"
          component={BuildTest}
          durationInFrames={totalFrames('build-test', FPS, OUTRO_HOLD)}
          fps={FPS}
          width={1920}
          height={1080}
          defaultProps={{ channelName: 'V8developing' }}
        />
        <Composition id="BuildSample" component={BuildSample} durationInFrames={totalFrames('build-sample', FPS)} fps={FPS} width={1920} height={1080} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="BuildRec" component={BuildRec} durationInFrames={totalFrames('build-rec', FPS)} fps={FPS} width={1920} height={1080} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="BuildRec2" component={BuildRec2} durationInFrames={totalFrames('build-rec2', FPS)} fps={FPS} width={1920} height={1080} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="BuildRec2Header" component={BuildRec2Header} durationInFrames={totalFrames('build-rec2', FPS)} fps={FPS} width={1920} height={1080} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Build01" component={Build01} durationInFrames={totalFrames('build-01', FPS, OUTRO_HOLD)} fps={FPS} width={1920} height={1080} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Build02" component={Build02} durationInFrames={totalFrames('build-02', FPS, OUTRO_HOLD)} fps={FPS} width={1920} height={1080} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Build03" component={Build03} durationInFrames={totalFrames('build-03', FPS, OUTRO_HOLD)} fps={FPS} width={1920} height={1080} defaultProps={{ channelName: 'V8developing' }} />
      </Folder>
      <Folder name="Videos">
        <Composition
          id="Video01"
          component={Video01}
          durationInFrames={totalFrames('video-01', FPS, OUTRO_HOLD)}
          fps={FPS}
          width={1920}
          height={1080}
          defaultProps={{ channelName: 'V8developing' }}
        />
        <Composition
          id="Video02"
          component={Video02}
          durationInFrames={totalFrames('video-02', FPS, OUTRO_HOLD)}
          fps={FPS}
          width={1920}
          height={1080}
          defaultProps={{ channelName: 'V8developing' }}
        />
        <Composition
          id="Video03"
          component={Video03}
          durationInFrames={totalFrames('video-03', FPS, OUTRO_HOLD)}
          fps={FPS}
          width={1920}
          height={1080}
          defaultProps={{ channelName: 'V8developing' }}
        />
        <Composition id="Video04" component={Video04} durationInFrames={totalFrames('video-04', FPS, OUTRO_HOLD)} fps={FPS} width={1920} height={1080} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Video05" component={Video05} durationInFrames={totalFrames('video-05', FPS, OUTRO_HOLD)} fps={FPS} width={1920} height={1080} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Video06" component={Video06} durationInFrames={totalFrames('video-06', FPS, OUTRO_HOLD)} fps={FPS} width={1920} height={1080} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Video07" component={Video07} durationInFrames={totalFrames('video-07', FPS, OUTRO_HOLD)} fps={FPS} width={1920} height={1080} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Video08" component={Video08} durationInFrames={totalFrames('video-08', FPS, OUTRO_HOLD)} fps={FPS} width={1920} height={1080} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Video09" component={Video09} durationInFrames={totalFrames('video-09', FPS, OUTRO_HOLD)} fps={FPS} width={1920} height={1080} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Video10" component={Video10} durationInFrames={totalFrames('video-10', FPS, OUTRO_HOLD)} fps={FPS} width={1920} height={1080} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Video11" component={Video11} durationInFrames={totalFrames('video-11', FPS, OUTRO_HOLD)} fps={FPS} width={1920} height={1080} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Video12" component={Video12} durationInFrames={totalFrames('video-12', FPS, OUTRO_HOLD)} fps={FPS} width={1920} height={1080} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Video13" component={Video13} durationInFrames={totalFrames('video-13', FPS, OUTRO_HOLD)} fps={FPS} width={1920} height={1080} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Video14" component={Video14} durationInFrames={totalFrames('video-14', FPS, OUTRO_HOLD)} fps={FPS} width={1920} height={1080} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Video15" component={Video15} durationInFrames={totalFrames('video-15', FPS, OUTRO_HOLD)} fps={FPS} width={1920} height={1080} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Video16" component={Video16} durationInFrames={totalFrames('video-16', FPS, OUTRO_HOLD)} fps={FPS} width={1920} height={1080} defaultProps={{ channelName: 'V8developing' }} />
      </Folder>
      <Folder name="Specials">
        <Composition id="VideoMCP" component={VideoMCP} durationInFrames={totalFrames('special-mcp', FPS, OUTRO_HOLD)} fps={FPS} width={1920} height={1080} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="ShortMCP1" component={ShortMCP1} durationInFrames={totalFrames('short-mcp-1', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="ShortMCP2" component={ShortMCP2} durationInFrames={totalFrames('short-mcp-2', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="ShortEvals1" component={ShortEvals1} durationInFrames={totalFrames('short-evals-1', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="ShortEvals2" component={ShortEvals2} durationInFrames={totalFrames('short-evals-2', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Still id="ThumbMCP" component={ThumbMCP} width={1280} height={720} />
        <Still id="ThumbMCPb" component={ThumbMCPb} width={1280} height={720} />
        <Still id="ThumbSMCP1" component={ThumbSMCP1} width={1080} height={1920} />
        <Still id="ThumbSMCP2" component={ThumbSMCP2} width={1080} height={1920} />
        <Still id="ThumbSEvals1" component={ThumbSEvals1} width={1080} height={1920} />
        <Still id="ThumbSEvals2" component={ThumbSEvals2} width={1080} height={1920} />
        <Composition id="VideoEvals" component={VideoEvals} durationInFrames={totalFrames('special-evals', FPS, OUTRO_HOLD)} fps={FPS} width={1920} height={1080} defaultProps={{ channelName: 'V8developing' }} />
        <Still id="ThumbEvalsA" component={ThumbEvalsA} width={1280} height={720} />
        <Still id="ThumbEvalsB" component={ThumbEvalsB} width={1280} height={720} />
        <Still id="ThumbEvalsC" component={ThumbEvalsC} width={1280} height={720} />
        <Composition id="VideoClaudeCode" component={VideoClaudeCode} durationInFrames={totalFrames('special-claude-code', FPS, OUTRO_HOLD)} fps={FPS} width={1920} height={1080} defaultProps={{ channelName: 'V8developing' }} />
        <Still id="ThumbClaudeCodeA" component={ThumbClaudeCodeA} width={1280} height={720} />
        <Still id="ThumbClaudeCodeB" component={ThumbClaudeCodeB} width={1280} height={720} />
        <Still id="ThumbClaudeCodeC" component={ThumbClaudeCodeC} width={1280} height={720} />
        <Composition id="VideoAgents" component={VideoAgents} durationInFrames={totalFrames('special-agents', FPS, OUTRO_HOLD)} fps={FPS} width={1920} height={1080} defaultProps={{ channelName: 'V8developing' }} />
        <Still id="ThumbAgentsA" component={ThumbAgentsA} width={1280} height={720} />
        <Still id="ThumbAgentsB" component={ThumbAgentsB} width={1280} height={720} />
        <Still id="ThumbAgentsC" component={ThumbAgentsC} width={1280} height={720} />
        <Composition id="ShortAgents1" component={ShortAgents1} durationInFrames={totalFrames('short-agents-1', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="ShortAgents2" component={ShortAgents2} durationInFrames={totalFrames('short-agents-2', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Still id="ThumbSAgents1" component={ThumbSAgents1} width={1080} height={1920} />
        <Still id="ThumbSAgents2" component={ThumbSAgents2} width={1080} height={1920} />
        <Composition id="ShortCC1" component={ShortCC1} durationInFrames={totalFrames('short-cc-1', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="ShortCC2" component={ShortCC2} durationInFrames={totalFrames('short-cc-2', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Still id="ThumbSCC1" component={ThumbSCC1} width={1080} height={1920} />
        <Still id="ThumbSCC2" component={ThumbSCC2} width={1080} height={1920} />
      </Folder>
      <Folder name="BuildAlongShorts">
        <Composition id="Build00Short01" component={Build00Short01} durationInFrames={totalFrames('build-00-short-01', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Build00Short02" component={Build00Short02} durationInFrames={totalFrames('build-00-short-02', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Build01Short01" component={Build01Short01} durationInFrames={totalFrames('build-01-short-01', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Build01Short02" component={Build01Short02} durationInFrames={totalFrames('build-01-short-02', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Build02Short01" component={Build02Short01} durationInFrames={totalFrames('build-02-short-01', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Build02Short02" component={Build02Short02} durationInFrames={totalFrames('build-02-short-02', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Build03Short01" component={Build03Short01} durationInFrames={totalFrames('build-03-short-01', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Build03Short02" component={Build03Short02} durationInFrames={totalFrames('build-03-short-02', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
      </Folder>
      <Folder name="Shorts">
        <Composition
          id="Short01"
          component={Short01}
          durationInFrames={totalFrames('short-01', FPS, SHORT_END_SECONDS * FPS)}
          fps={FPS}
          width={1080}
          height={1920}
          defaultProps={{ channelName: 'V8developing' }}
        />
        <Composition
          id="Short02"
          component={Short02}
          durationInFrames={totalFrames('short-02', FPS, SHORT_END_SECONDS * FPS)}
          fps={FPS}
          width={1080}
          height={1920}
          defaultProps={{ channelName: 'V8developing' }}
        />
        <Composition
          id="Short03"
          component={Short03}
          durationInFrames={totalFrames('short-03', FPS, SHORT_END_SECONDS * FPS)}
          fps={FPS}
          width={1080}
          height={1920}
          defaultProps={{ channelName: 'V8developing' }}
        />
        <Composition
          id="Short04"
          component={Short04}
          durationInFrames={totalFrames('short-04', FPS, SHORT_END_SECONDS * FPS)}
          fps={FPS}
          width={1080}
          height={1920}
          defaultProps={{ channelName: 'V8developing' }}
        />
        <Composition
          id="Short05"
          component={Short05}
          durationInFrames={totalFrames('short-05', FPS, SHORT_END_SECONDS * FPS)}
          fps={FPS}
          width={1080}
          height={1920}
          defaultProps={{ channelName: 'V8developing' }}
        />
        <Composition id="Short06" component={Short06} durationInFrames={totalFrames('short-06', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short07" component={Short07} durationInFrames={totalFrames('short-07', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short08" component={Short08} durationInFrames={totalFrames('short-08', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short09" component={Short09} durationInFrames={totalFrames('short-09', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short10" component={Short10} durationInFrames={totalFrames('short-10', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short11" component={Short11} durationInFrames={totalFrames('short-11', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short12" component={Short12} durationInFrames={totalFrames('short-12', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short13" component={Short13} durationInFrames={totalFrames('short-13', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short14" component={Short14} durationInFrames={totalFrames('short-14', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short15" component={Short15} durationInFrames={totalFrames('short-15', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short16" component={Short16} durationInFrames={totalFrames('short-16', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short17" component={Short17} durationInFrames={totalFrames('short-17', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short18" component={Short18} durationInFrames={totalFrames('short-18', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short19" component={Short19} durationInFrames={totalFrames('short-19', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short20" component={Short20} durationInFrames={totalFrames('short-20', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short21" component={Short21} durationInFrames={totalFrames('short-21', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short22" component={Short22} durationInFrames={totalFrames('short-22', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short23" component={Short23} durationInFrames={totalFrames('short-23', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short24" component={Short24} durationInFrames={totalFrames('short-24', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short25" component={Short25} durationInFrames={totalFrames('short-25', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short26" component={Short26} durationInFrames={totalFrames('short-26', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short27" component={Short27} durationInFrames={totalFrames('short-27', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short28" component={Short28} durationInFrames={totalFrames('short-28', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short29" component={Short29} durationInFrames={totalFrames('short-29', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short30" component={Short30} durationInFrames={totalFrames('short-30', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short31" component={Short31} durationInFrames={totalFrames('short-31', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short32" component={Short32} durationInFrames={totalFrames('short-32', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short33" component={Short33} durationInFrames={totalFrames('short-33', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short34" component={Short34} durationInFrames={totalFrames('short-34', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short35" component={Short35} durationInFrames={totalFrames('short-35', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short36" component={Short36} durationInFrames={totalFrames('short-36', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short37" component={Short37} durationInFrames={totalFrames('short-37', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short38" component={Short38} durationInFrames={totalFrames('short-38', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short39" component={Short39} durationInFrames={totalFrames('short-39', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short40" component={Short40} durationInFrames={totalFrames('short-40', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
        <Composition id="Short41" component={Short41} durationInFrames={totalFrames('short-41', FPS, SHORT_END_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ channelName: 'V8developing' }} />
      </Folder>
      <Folder name="Thumbnails">
        <Still id="Thumb01" component={Thumb01} width={1280} height={720} />
        <Still id="Thumb02" component={Thumb02} width={1280} height={720} />
        <Still id="Thumb03" component={Thumb03} width={1280} height={720} />
        <Still id="Thumb04" component={Thumb04} width={1280} height={720} />
        <Still id="Thumb05" component={Thumb05} width={1280} height={720} />
        <Still id="Thumb06" component={Thumb06} width={1280} height={720} />
        <Still id="Thumb07" component={Thumb07} width={1280} height={720} />
        <Still id="Thumb08" component={Thumb08} width={1280} height={720} />
        <Still id="Thumb09" component={Thumb09} width={1280} height={720} />
        <Still id="Thumb10" component={Thumb10} width={1280} height={720} />
        <Still id="Thumb11" component={Thumb11} width={1280} height={720} />
        <Still id="Thumb12" component={Thumb12} width={1280} height={720} />
        <Still id="Thumb13" component={Thumb13} width={1280} height={720} />
        <Still id="Thumb14" component={Thumb14} width={1280} height={720} />
        <Still id="Thumb15" component={Thumb15} width={1280} height={720} />
        <Still id="Thumb16" component={Thumb16} width={1280} height={720} />
        {[ThumbS09, ThumbS10, ThumbS11, ThumbS12, ThumbS13, ThumbS14, ThumbS15, ThumbS16, ThumbS17, ThumbS18, ThumbS19, ThumbS20, ThumbS21, ThumbS22, ThumbS23, ThumbS24, ThumbS25, ThumbS26, ThumbS27, ThumbS28, ThumbS29, ThumbS30, ThumbS31, ThumbS32, ThumbS33, ThumbS34, ThumbS35, ThumbS36, ThumbS37, ThumbS38, ThumbS39, ThumbS40, ThumbS41].map((C, i) => (
          <Still key={i} id={`ThumbS${String(i + 9).padStart(2, '0')}`} component={C} width={1080} height={1920} />
        ))}
        <Still id="ThumbB01S01" component={ThumbB01S01} width={1080} height={1920} />
        <Still id="ThumbB01S02" component={ThumbB01S02} width={1080} height={1920} />
        <Still id="ThumbB02S01" component={ThumbB02S01} width={1080} height={1920} />
        <Still id="ThumbB02S02" component={ThumbB02S02} width={1080} height={1920} />
        <Still id="ThumbB02" component={ThumbB02} width={1280} height={720} />
        <Still id="ThumbB03S01" component={ThumbB03S01} width={1080} height={1920} />
        <Still id="ThumbB03S02" component={ThumbB03S02} width={1080} height={1920} />
        <Still id="ThumbB03" component={ThumbB03} width={1280} height={720} />
        <Still id="ThumbB00" component={ThumbB00} width={1280} height={720} />
        <Still id="ThumbB01" component={ThumbB01} width={1280} height={720} />
      </Folder>
      <Folder name="Thumbnail-variants">
        <Still id="ThumbV-B00b" component={ThumbVB00b} width={1280} height={720} />
        <Still id="ThumbV-01b" component={ThumbV01b} width={1280} height={720} />
        <Still id="ThumbV-02b" component={ThumbV02b} width={1280} height={720} />
        <Still id="ThumbV-03b" component={ThumbV03b} width={1280} height={720} />
        <Still id="ThumbV-06b" component={ThumbV06b} width={1280} height={720} />
      </Folder>
      <Folder name="Prototypes">
        <Composition id="AvatarPrototype" component={AvatarPrototype} durationInFrames={AVATAR_PROTOTYPE_FRAMES} fps={FPS} width={1920} height={1080} defaultProps={{ debug: true }} />
      </Folder>
      <Folder name="Setup">
        <Composition id="Audition" component={Audition} durationInFrames={4 * AUDITION_SECONDS * FPS} fps={FPS} width={1920} height={1080} />
        <Composition id="Showcase" component={Showcase} durationInFrames={Math.round(34.5 * FPS)} fps={FPS} width={1920} height={1080} />
      </Folder>
    </>
  );
};
