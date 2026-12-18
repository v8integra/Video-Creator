import { useState } from 'react';
import type { StepState, TimeMark } from '../../shared/types';

interface Props {
  videoId: string;
  step: StepState;
  /** Topic step: the picked option (1-based), and how many there are. */
  chosen?: number;
  optionCount?: number;
  /** Notes at times in the outputs; Reject sends them with the note. */
  marks?: TimeMark[];
  onSent?: () => void;
}

/** Approve, or Reject with a note. These are the only way a step gets approved or sent back. */
export function ReviewBar({ videoId, step, chosen, optionCount = 0, marks = [], onSent }: Props) {
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const open = step.status === 'needs-review';
  const needsPick = step.n === 1 && optionCount > 1 && !chosen;

  async function run(fn: () => Promise<{ ok: boolean; error?: string }>) {
    setBusy(true);
    setError('');
    const res = await fn();
    setBusy(false);
    if (!res.ok) setError(res.error ?? 'Failed.');
    else {
      setRejecting(false);
      setNote('');
      onSent?.();
    }
  }

  if (!open)
    return (
      <p className="muted small review-closed">
        {step.status === 'approved' ? 'Approved.' : step.status === 'redo' ? 'Sent back with your note; Claude is redoing it.' : 'Approve and Reject open when Claude puts this step up for review.'}
      </p>
    );

  return (
    <div className="review-bar">
      {!rejecting ? (
        <div className="actions">
          <button className="primary" disabled={busy || needsPick} title={needsPick ? 'Pick an option first' : ''} onClick={() => run(() => window.api.approveStep(videoId, step.n, chosen))}>
            Approve{step.n === 1 && chosen ? ` option ${chosen}` : ''}
          </button>
          <button disabled={busy} onClick={() => setRejecting(true)}>
            Reject…{marks.length ? ` (${marks.length} note${marks.length > 1 ? 's' : ''} by time)` : ''}
          </button>
        </div>
      ) : (
        <div className="reject-box">
          <label className="field">
            <span>
              {step.n === 1 ? 'What should the new options be like? (the current options are cleared)' : 'What should change? Only that part is redone.'}
              {marks.length > 0 && <span className="muted small"> Your {marks.length} note{marks.length > 1 ? 's' : ''} by time go with it; this box can stay empty.</span>}
            </span>
            <textarea rows={3} autoFocus value={note} onChange={(e) => setNote(e.target.value)} placeholder={step.n === 1 ? 'More beginner-friendly angles…' : 'At 4:30 the audio cuts out…'} />
          </label>
          <div className="actions">
            <button className="danger" disabled={busy || (!note.trim() && !marks.length)} onClick={() => run(() => window.api.rejectStep(videoId, step.n, note, marks))}>
              Reject and send note
            </button>
            <button disabled={busy} onClick={() => setRejecting(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}
      {error && <p className="error">{error}</p>}
    </div>
  );
}
