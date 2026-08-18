import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { api } from '../services/api';
import { locationService } from '../services/locationService';
import { LocationCoordinates, Trip } from '../types/trip';
import { createDriverId } from '../utils/driverId';
import { getReadableError } from '../utils/errors';

const DRIVER_ID_STORAGE_KEY = 'cargo-transfer.driverId';
const ACTIVE_TRIP_STORAGE_KEY = 'cargo-transfer.activeTrip';

type LoadingState = {
  initialize: boolean;
  createTrip: boolean;
  completeTrip: boolean;
  locationUpdate: boolean;
};

type AppState = {
  driverId: string | null;
  activeTrip: Trip | null;
  currentLocation: LocationCoordinates | null;
  isTracking: boolean;
  lastLocationUpdateAt: string | null;
  loading: LoadingState;
  error: string | null;
  initializeDriver: () => Promise<void>;
  setCurrentLocation: (location: LocationCoordinates | null) => void;
  setError: (error: string | null) => void;
  createTrip: (meetingPoint: LocationCoordinates) => Promise<Trip>;
  updateDriverLocation: () => Promise<void>;
  completeTrip: () => Promise<void>;
  startTracking: () => void;
  stopTracking: () => void;
};

const initialLoading: LoadingState = {
  initialize: false,
  createTrip: false,
  completeTrip: false,
  locationUpdate: false
};

export const useAppStore = create<AppState>((set, get) => ({
  driverId: null,
  activeTrip: null,
  currentLocation: null,
  isTracking: false,
  lastLocationUpdateAt: null,
  loading: initialLoading,
  error: null,

  async initializeDriver() {
    set((state) => ({
      loading: { ...state.loading, initialize: true },
      error: null
    }));

    try {
      let driverId = await AsyncStorage.getItem(DRIVER_ID_STORAGE_KEY);

      if (!driverId) {
        driverId = createDriverId();
        await AsyncStorage.setItem(DRIVER_ID_STORAGE_KEY, driverId);
      }

      const storedTrip = await AsyncStorage.getItem(ACTIVE_TRIP_STORAGE_KEY);
      const activeTrip = storedTrip ? (JSON.parse(storedTrip) as Trip) : null;

      set({
        driverId,
        activeTrip: activeTrip?.status === 'active' ? activeTrip : null,
        isTracking: activeTrip?.status === 'active',
        loading: { ...get().loading, initialize: false }
      });
    } catch (error) {
      set((state) => ({
        error: getReadableError(error, 'Failed to initialize driver.'),
        loading: { ...state.loading, initialize: false }
      }));
    }
  },

  setCurrentLocation(location) {
    set({ currentLocation: location });
  },

  setError(error) {
    set({ error });
  },

  async createTrip(meetingPoint) {
    const driverId = get().driverId;

    if (!driverId) {
      throw new Error('Driver is not ready yet.');
    }

    set((state) => ({
      loading: { ...state.loading, createTrip: true },
      error: null
    }));

    try {
      const response = await api.createTrip({
        driverId,
        meetingLat: meetingPoint.lat,
        meetingLng: meetingPoint.lng
      });

      const trip: Trip = {
        id: response.id,
        publicToken: response.publicToken,
        driverSecret: response.driverSecret,
        trackingUrl: response.trackingUrl,
        status: response.status,
        meetingPoint,
        driverLocation: null,
        etaMinutes: null,
        distanceMeters: null,
        updatedAt: null
      };

      await AsyncStorage.setItem(ACTIVE_TRIP_STORAGE_KEY, JSON.stringify(trip));

      set((state) => ({
        activeTrip: trip,
        isTracking: true,
        loading: { ...state.loading, createTrip: false }
      }));

      return trip;
    } catch (error) {
      const message = getReadableError(error, 'Failed to create trip.');
      set((state) => ({
        error: message,
        loading: { ...state.loading, createTrip: false }
      }));
      throw new Error(message);
    }
  },

  async updateDriverLocation() {
    const { activeTrip, driverId } = get();

    if (!activeTrip || activeTrip.status !== 'active' || !driverId) {
      return;
    }

    set((state) => ({
      loading: { ...state.loading, locationUpdate: true }
    }));

    try {
      const location = await locationService.getCurrentLocation();
      const response = await api.updateDriverLocation(activeTrip.id, {
        driverId,
        driverSecret: activeTrip.driverSecret,
        lat: location.lat,
        lng: location.lng
      });

      const updatedAt = new Date().toISOString();
      const updatedTrip: Trip = {
        ...activeTrip,
        driverLocation: location,
        etaMinutes: response.etaMinutes,
        distanceMeters: response.distanceMeters,
        updatedAt
      };

      await AsyncStorage.setItem(ACTIVE_TRIP_STORAGE_KEY, JSON.stringify(updatedTrip));

      set((state) => ({
        activeTrip: updatedTrip,
        currentLocation: location,
        lastLocationUpdateAt: updatedAt,
        error: null,
        loading: { ...state.loading, locationUpdate: false }
      }));
    } catch (error) {
      set((state) => ({
        error: getReadableError(error, 'Failed to update location.'),
        loading: { ...state.loading, locationUpdate: false }
      }));
    }
  },

  async completeTrip() {
    const { activeTrip, driverId } = get();

    if (!activeTrip || !driverId) {
      throw new Error('No active trip to complete.');
    }

    if (activeTrip.status !== 'active') {
      throw new Error('Trip is already completed.');
    }

    set((state) => ({
      loading: { ...state.loading, completeTrip: true },
      error: null
    }));

    try {
      const response = await api.completeTrip(activeTrip.id, {
        driverId,
        driverSecret: activeTrip.driverSecret
      });
      const completedTrip: Trip = {
        ...activeTrip,
        status: response.status
      };

      await AsyncStorage.removeItem(ACTIVE_TRIP_STORAGE_KEY);

      set((state) => ({
        activeTrip: completedTrip,
        isTracking: false,
        loading: { ...state.loading, completeTrip: false }
      }));
    } catch (error) {
      const message = getReadableError(error, 'Failed to complete trip.');
      set((state) => ({
        error: message,
        loading: { ...state.loading, completeTrip: false }
      }));
      throw new Error(message);
    }
  },

  startTracking() {
    set({ isTracking: true });
  },

  stopTracking() {
    set({ isTracking: false });
  }
}));
