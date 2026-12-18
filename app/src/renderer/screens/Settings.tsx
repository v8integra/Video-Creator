import { useCallback, useEffect, useState } from 'react';
import type { Settings as S } from '../../shared/types';
import { QuotaLine, useQuota } from './Trends';

type Loaded = S & { keyHint: string | null; envFileHasKey: boolean };

export function Settings() {
  const [s, setS] = useState<Loaded | null>(null);
  const [key, setKey] = useState('');
  const [limit, setLimit] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const q = useQuota();

  const load = useCallback(() => {
    void window.api.getSettings().then((x) => {
      setS(x);
      setLimit(String(x.quotaLimit));
    });
  }, []);
  useEffect(load, [load]);

  async function act(fn: () => Promise<{ ok: true } | { ok: false; error: string }>, done: string) {
    setMsg('');
    setError('');
    const r = await fn();
    if (r.ok) setMsg(done);
    else setError(r.error);
    load();
  }

  if (!s) return null;
  return (
    <div className="settings">
      <h1>Settings</h1>

      <section>
        <h2>YouTube Data API</h2>
        <p className="small">
          Key: {s.keyHint ? <strong>set (ends {s.keyHint})</strong> : <strong>not set</strong>}. It's stored encrypted for your Windows user and never shown, logged or given to Claude.
        </p>
        {s.envFileHasKey && s.keyHint && (
          <p className="warn-box small">
            The key is also in the Video-Creator folder's <code>.env</code> file. It's git-ignored, but Claude Code in the app can read files in this folder. The app has its own encrypted copy now, so you can delete the line from <code>.env</code>.
          </p>
        )}
        <div className="row">
          <input type="password" value={key} onChange={(e) => setKey(e.target.value)} placeholder={s.keyHint ? 'Replace the key' : 'Paste the API key'} />
          <button className="primary" disabled={!key.trim()} onClick={() => act(() => window.api.setYoutubeKey(key).finally(() => setKey('')), 'Key saved.')}>
            Save key
          </button>
          {s.keyHint && <button onClick={() => act(() => window.api.setYoutubeKey(null), 'Key removed.')}>Remove</button>}
        </div>
        <p>
          <QuotaLine q={q} />
        </p>
        <div className="row">
          <label>
            Daily limit (units){' '}
            <input type="number" min={100} max={10000} step={100} value={limit} onChange={(e) => setLimit(e.target.value)} style={{ width: 110 }} />
          </label>
          <button disabled={Number(limit) === s.quotaLimit} onClick={() => act(() => window.api.saveSettings({ quotaLimit: Number(limit) }), 'Limit saved.')}>
            Save
          </button>
          <span className="muted small">YouTube gives 10,000 a day. A search costs 100; video, channel and playlist lookups cost 1.</span>
        </div>
      </section>

      <section>
        <h2>Models</h2>
        {(
          [
            ['trendAnalysis', 'Trend analysis', 'Filters results to the seed, clusters them and drafts options.'],
            ['thumbnailAnalysis', 'Thumbnail analysis', 'Reads the reference thumbnails and summarises their patterns (scoring ours comes in slice 11).'],
          ] as const
        ).map(([k, label, hint]) => (
          <div className="row" key={k}>
            <span className="setting-label">{label}</span>
            {(['local', 'claude'] as const).map((v) => (
              <button key={v} className={`version-tab ${s[k] === v ? 'on' : ''}`} onClick={() => act(() => window.api.saveSettings({ [k]: v }), 'Saved.')}>
                {v === 'local' ? `Local (${s.ollamaModel})` : 'Claude'}
              </button>
            ))}
            <span className="muted small">{hint}</span>
          </div>
        ))}
      </section>

      {msg && <p className="ok small">{msg}</p>}
      {error && <p className="error">{error}</p>}
    </div>
  );
}
