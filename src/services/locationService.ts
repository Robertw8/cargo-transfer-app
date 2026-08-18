import * as Location from 'expo-location';
import { LocationCoordinates } from '../types/trip';

export type LocationPermissionResult = {
  granted: boolean;
  error?: string;
};

export const locationService = {
  async requestPermission(): Promise<LocationPermissionResult> {
    const { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== Location.PermissionStatus.GRANTED) {
      return {
        granted: false,
        error: 'Location permission denied. Enable location access to create and run trips.'
      };
    }

    return { granted: true };
  },

  async getCurrentLocation(): Promise<LocationCoordinates> {
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High
    });

    return {
      lat: location.coords.latitude,
      lng: location.coords.longitude
    };
  }
};
