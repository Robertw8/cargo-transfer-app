import { PublicTrip } from '../types/trip';

export function TripClosedBanner({ trip }: { trip: PublicTrip }) {
  if (trip.status === 'active') return null;
  return <div className="closed-banner">This trip is {trip.status}. Live tracking is closed.</div>;
}
