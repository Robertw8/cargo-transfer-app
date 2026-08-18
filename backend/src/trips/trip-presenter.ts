import { Trip } from '@prisma/client';

export function toPublicTrip(trip: Trip) {
  return {
    meetingLat: trip.meetingLat,
    meetingLng: trip.meetingLng,
    meetingAddress: trip.meetingAddress,
    driverLat: trip.driverLat,
    driverLng: trip.driverLng,
    etaMinutes: trip.etaMinutes,
    distanceMeters: trip.distanceMeters,
    status: trip.status,
    updatedAt: trip.updatedAt.toISOString()
  };
}
