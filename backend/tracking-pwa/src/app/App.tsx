import { createRoot } from 'react-dom/client';
import { Router } from './router';
import './styles.css';

function App() {
  const token = window.location.pathname.match(/^\/track\/([^/]+)$/)?.[1];
  if (token) {
    const manifest = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
    if (manifest) {
      manifest.href = `/manifest.webmanifest?token=${encodeURIComponent(decodeURIComponent(token))}`;
    }
  }

  return <Router />;
}

createRoot(document.getElementById('root') as HTMLElement).render(<App />);
