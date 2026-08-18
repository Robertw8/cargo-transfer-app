import { create } from 'zustand';
import { PublicTrip } from '../types/trip';

type ConnectionStatus = 'connected' | 'reconnecting' | 'offline' | 'polling';

type TripStore = {
  publicToken: string | null;
  trip: PublicTrip | null;
  isLoading: boolean;
  error: string | null;
  connectionStatus: ConnectionStatus;
  isOfflineSnapshot: boolean;
  setPublicToken: (token: string) => void;
  setTrip: (trip: PublicTrip, options?: { offline?: boolean }) => void;
  updateTrip: (trip: Partial<PublicTrip>) => void;
  setLoading: (value: boolean) => void;
  setConnectionStatus: (status: ConnectionStatus) => void;
  setError: (error: string | null) => void;
};

export const useTripStore = create<TripStore>((set) => ({
  publicToken: null,
  trip: null,
  isLoading: true,
  error: null,
  connectionStatus: 'offline',
  isOfflineSnapshot: false,
  setPublicToken: (publicToken) => set({ publicToken }),
  setTrip: (trip, options) => set({ trip, isOfflineSnapshot: Boolean(options?.offline), error: null }),
  updateTrip: (patch) => set((state) => ({ trip: state.trip ? { ...state.trip, ...patch } : (patch as PublicTrip), isOfflineSnapshot: false })),
  setLoading: (isLoading) => set({ isLoading }),
  setConnectionStatus: (connectionStatus) => set({ connectionStatus }),
  setError: (error) => set({ error })
}));
