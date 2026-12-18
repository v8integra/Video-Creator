import { useCallback, useEffect, useState } from 'react';
import type { ChannelInfo, VideoState } from '../shared/types';
import { Home } from './screens/Home';
import { NewVideo } from './screens/NewVideo';
import { AbLog } from './screens/AbLog';
import { Settings } from './screens/Settings';
import { ThumbLab } from './screens/ThumbLab';
import { Trends } from './screens/Trends';
import { Workspace } from './screens/Workspace';

export type Route = { screen: 'home' } | { screen: 'new' } | { screen: 'video'; id: string } | { screen: 'trends' } | { screen: 'thumbs' } | { screen: 'ab' } | { screen: 'settings' };

export function App() {
  const [route, setRoute] = useState<Route>({ screen: 'home' });
  const [channels, setChannels] = useState<ChannelInfo[]>([]);
  const [videos, setVideos] = useState<VideoState[]>([]);

  const refresh = useCallback(() => {
    window.api.listVideos().then(setVideos);
  }, []);

  useEffect(() => {
    window.api.listChannels().then(setChannels);
    refresh();
    return window.api.onVideosChanged(refresh);
  }, [refresh]);

  const channelName = (id: string) => channels.find((c) => c.id === id)?.name ?? id;

  return (
    <div className="app">
      <header className="topbar">
        <button className="brand" onClick={() => setRoute({ screen: 'home' })}>
          Video-Creator
        </button>
        {route.screen !== 'home' && (
          <button className="link" onClick={() => setRoute({ screen: 'home' })}>
            ← Home
          </button>
        )}
        <nav className="topnav">
          <button className={`link ${route.screen === 'trends' ? 'on' : ''}`} onClick={() => setRoute({ screen: 'trends' })}>
            Trends
          </button>
          <button className={`link ${route.screen === 'thumbs' ? 'on' : ''}`} onClick={() => setRoute({ screen: 'thumbs' })}>
            Thumbnail lab
          </button>
          <button className={`link ${route.screen === 'ab' ? 'on' : ''}`} onClick={() => setRoute({ screen: 'ab' })}>
            A/B log
          </button>
          <button className={`link ${route.screen === 'settings' ? 'on' : ''}`} onClick={() => setRoute({ screen: 'settings' })}>
            Settings
          </button>
        </nav>
      </header>
      <main className="content">
        {route.screen === 'home' && <Home videos={videos} channelName={channelName} channels={channels} go={setRoute} />}
        {route.screen === 'new' && <NewVideo channels={channels} go={setRoute} onCreated={refresh} />}
        {route.screen === 'trends' && <Trends />}
        {route.screen === 'thumbs' && <ThumbLab />}
        {route.screen === 'ab' && <AbLog />}
        {route.screen === 'settings' && <Settings />}
        {route.screen === 'video' && (
          <Workspace video={videos.find((v) => v.id === route.id) ?? null} channelName={channelName} />
        )}
      </main>
    </div>
  );
}
