export type TripStatus = 'active' | 'completed' | 'expired' | 'cancelled';

export type PublicTrip = {
  meetingLat: number;
  meetingLng: number;
  meetingAddress?: string | null;
  driverLat: number | null;
  driverLng: number | null;
  etaMinutes: number | null;
  distanceMeters: number | null;
  status: TripStatus;
  updatedAt: string;
};
