import { TrackPage } from '../pages/TrackPage';
import { OfflinePage } from '../pages/OfflinePage';

export function Router() {
  const path = window.location.pathname;

  if (path === '/track/offline') {
    return <OfflinePage />;
  }

  const match = path.match(/^\/track\/([^/]+)$/);

  if (match) {
    return <TrackPage publicToken={decodeURIComponent(match[1])} />;
  }

  return <OfflinePage />;
}
