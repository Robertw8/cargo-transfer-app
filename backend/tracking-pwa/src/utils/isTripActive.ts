import { PublicTrip } from '../types/trip';

export function isTripActive(trip: PublicTrip | null): boolean {
  return trip?.status === 'active';
}
