import { currentStep, STEPS, type ChannelInfo, type VideoState } from '../../shared/types';
import type { Route } from '../App';
import { StatusBadge } from '../components/StatusBadge';
import { QuotaLine, useQuota } from './Trends';

interface Props {
  videos: VideoState[];
  channels: ChannelInfo[];
  channelName: (id: string) => string;
  go: (r: Route) => void;
}

export function Home({ videos, channels, channelName, go }: Props) {
  const done = (v: VideoState) => currentStep(v) === null;
  const q = useQuota();
  return (
    <div className="home">
      <div className="home-head">
        <h1>Videos</h1>
        <button className="primary" onClick={() => go({ screen: 'new' })}>
          New video
        </button>
      </div>
      <p>
        <QuotaLine q={q} />
      </p>

      {videos.length === 0 && <p className="empty">No videos yet. Start one with New video.</p>}

      {channels.map((ch) => {
        const mine = videos.filter((v) => v.channel === ch.id);
        if (!mine.length) return null;
        return (
          <section key={ch.id} className="channel-group">
            <h2>{ch.name}</h2>
            {[
              ['In progress', mine.filter((v) => !done(v))],
              ['Done', mine.filter(done)],
            ].map(([label, list]) =>
              (list as VideoState[]).length ? (
                <div key={label as string}>
                  <h3>{label as string}</h3>
                  <ul className="video-list">
                    {(list as VideoState[]).map((v) => {
                      const step = currentStep(v);
                      const def = step && STEPS.find((s) => s.n === step.n);
                      return (
                        <li key={v.id}>
                          <button className="video-row" onClick={() => go({ screen: 'video', id: v.id })}>
                            <span className="video-id">{v.id}</span>
                            <span className="video-title">{v.title}</span>
                            <span className="video-step">
                              {step && def ? (
                                <>
                                  Step {step.n}: {def.name} <StatusBadge status={step.status} />
                                </>
                              ) : (
                                'All steps approved'
                              )}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null,
            )}
          </section>
        );
      })}
      {videos.some((v) => !channels.find((c) => c.id === v.channel)) && (
        <p className="error">Some videos belong to a channel with no profile in channels/: {videos.filter((v) => !channels.find((c) => c.id === v.channel)).map((v) => `${v.id} (${channelName(v.channel)})`).join(', ')}</p>
      )}
    </div>
  );
}
