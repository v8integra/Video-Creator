import { useEffect, useState } from 'react';
import type { StepOutput, ThumbEval, ThumbResearch, TimeMark } from '../../shared/types';
import { PackageView } from './PackageView';
import { ScoreCards } from './ScoreCards';
import { ResearchView } from '../screens/ThumbLab';
import { mediaUrl } from '../lib/media';
import { renderMarkdown } from '../lib/markdown';
import { AudioCard, VideoCard } from './MediaCards';

interface Props {
  output: StepOutput;
  canMark: boolean;
  marks: TimeMark[];
  onMark: (m: TimeMark) => void;
}

function TextFile({ path, markdown }: { path: string; markdown: boolean }) {
  const [text, setText] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    setText(undefined);
    window.api.readText(path).then(setText);
  }, [path]);
  if (text === undefined) return <p className="muted small">Loading…</p>;
  if (text === null) return <p className="error small">Can't read {path}.</p>;
  if (markdown) return <div className="markdown" dangerouslySetInnerHTML={{ __html: renderMarkdown(text) }} />;
  return <pre className="text-file">{text}</pre>;
}

/** A thumbnail research registered on a step: the feed, pattern and references as they were. */
function FeedFile({ path }: { path: string }) {
  const [r, setR] = useState<ThumbResearch | null | undefined>(undefined);
  useEffect(() => {
    setR(undefined);
    window.api.readText(path).then((t) => setR(t ? (JSON.parse(t) as ThumbResearch) : null));
  }, [path]);
  if (r === undefined) return <p className="muted small">Loading…</p>;
  if (r === null) return <p className="error small">Can't read {path}.</p>;
  return <ResearchView r={r} />;
}

function EvalFile({ path }: { path: string }) {
  const [e, setE] = useState<ThumbEval | null | undefined>(undefined);
  useEffect(() => {
    setE(undefined);
    window.api.readText(path).then((t) => setE(t ? (JSON.parse(t) as ThumbEval) : null));
  }, [path]);
  if (e === undefined) return <p className="muted small">Loading…</p>;
  if (e === null) return <p className="error small">Can't read {path}.</p>;
  return <ScoreCards e={e} />;
}

/** One registered output, shown the way its kind needs. */
export function OutputView({ output, canMark, marks, onMark }: Props) {
  const p = output.path;
  const head = (
    <div className="output-head">
      <strong>{output.label}</strong> {p && <code>{p}</code>}
    </div>
  );
  if (!p) return head;
  switch (output.kind) {
    case 'package':
      return (
        <div className="output-block">
          {head}
          <PackageView path={p} />
        </div>
      );
    case 'thumbeval':
      return (
        <div className="output-block">
          {head}
          <EvalFile path={p} />
        </div>
      );
    case 'feed':
      return (
        <div className="output-block">
          {head}
          <FeedFile path={p} />
        </div>
      );
    case 'audio':
      return <AudioCard output={output} canMark={canMark} marks={marks} onMark={onMark} />;
    case 'video':
      return <VideoCard output={output} canMark={canMark} marks={marks} onMark={onMark} />;
    case 'image':
      return (
        <div className="output-block">
          {head}
          <img className="output-image" src={mediaUrl(p, output.stamp)} alt={output.label} />
        </div>
      );
    case 'markdown':
      return (
        <div className="output-block">
          {head}
          <TextFile path={p} markdown />
        </div>
      );
    case 'text':
      return (
        <div className="output-block">
          {head}
          <TextFile path={p} markdown={/\.md$/i.test(p)} />
        </div>
      );
    default:
      return <div className="output-block">{head}</div>;
  }
}
