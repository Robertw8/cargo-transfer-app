export type TripStatus = 'active' | 'completed' | 'expired' | 'cancelled';

export type LocationCoordinates = {
  lat: number;
  lng: number;
};

export type Trip = {
  id: string;
  publicToken: string;
  driverSecret: string;
  trackingUrl: string;
  status: TripStatus;
  meetingPoint: LocationCoordinates;
  driverLocation: LocationCoordinates | null;
  etaMinutes: number | null;
  distanceMeters: number | null;
  updatedAt: string | null;
};

export type CreateTripRequest = {
  driverId: string;
  meetingLat: number;
  meetingLng: number;
};

export type CreateTripResponse = {
  id: string;
  publicToken: string;
  driverSecret: string;
  trackingUrl: string;
  status: 'active';
  expiresAt: string;
};

export type UpdateDriverLocationRequest = {
  driverId: string;
  driverSecret: string;
  lat: number;
  lng: number;
};

export type UpdateDriverLocationResponse = {
  success: true;
  tripId: string;
  driverLat: number;
  driverLng: number;
  etaMinutes: number;
  distanceMeters: number;
  updatedAt: string;
};

export type CompleteTripRequest = {
  driverId: string;
  driverSecret: string;
};

export type CompleteTripResponse = {
  success: true;
  status: 'completed';
  completedAt: string;
};

export type PublicTripResponse = {
  meetingLat: number;
  meetingLng: number;
  driverLat: number | null;
  driverLng: number | null;
  etaMinutes: number | null;
  distanceMeters: number | null;
  status: TripStatus;
  updatedAt: string;
};
