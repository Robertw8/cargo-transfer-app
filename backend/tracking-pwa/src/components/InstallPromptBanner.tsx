import { useEffect } from 'react';
import { usePwaStore } from '../store/pwaStore';
import { BeforeInstallPromptEvent } from '../types/pwa';
import { detectIosSafari } from '../utils/detectIosSafari';
import { isStandalonePwa } from '../utils/isStandalonePwa';

export function InstallPromptBanner() {
  const { canInstall, deferredPrompt, isIos, isInstalled, setCanInstall, setDeferredPrompt, setInstalled, setIsIos } = usePwaStore();

  useEffect(() => {
    setInstalled(isStandalonePwa());
    setIsIos(detectIosSafari());
    const handler = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
      setCanInstall(true);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, [setCanInstall, setDeferredPrompt, setInstalled, setIsIos]);

  if (isInstalled) return null;

  if (isIos) {
    return <div className="install-banner">Install: tap Share {'->'} Add to Home Screen</div>;
  }

  if (!canInstall || !deferredPrompt) return null;

  return (
    <button
      className="install-banner button"
      onClick={async () => {
        await deferredPrompt.prompt();
        await deferredPrompt.userChoice;
        setCanInstall(false);
        setDeferredPrompt(null);
      }}
    >
      Install tracking app
    </button>
  );
}
