import { create } from 'zustand';
import { BeforeInstallPromptEvent } from '../types/pwa';

type PwaStore = {
  canInstall: boolean;
  isInstalled: boolean;
  isIos: boolean;
  deferredPrompt: BeforeInstallPromptEvent | null;
  setCanInstall: (value: boolean) => void;
  setInstalled: (value: boolean) => void;
  setIsIos: (value: boolean) => void;
  setDeferredPrompt: (event: BeforeInstallPromptEvent | null) => void;
};

export const usePwaStore = create<PwaStore>((set) => ({
  canInstall: false,
  isInstalled: false,
  isIos: false,
  deferredPrompt: null,
  setCanInstall: (canInstall) => set({ canInstall }),
  setInstalled: (isInstalled) => set({ isInstalled }),
  setIsIos: (isIos) => set({ isIos }),
  setDeferredPrompt: (deferredPrompt) => set({ deferredPrompt })
}));
