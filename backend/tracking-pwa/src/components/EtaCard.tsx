import { PublicTrip } from '../types/trip';
import { formatDistance } from '../utils/formatDistance';
import { formatEta } from '../utils/formatEta';

export function EtaCard({ trip }: { trip: PublicTrip }) {
  return (
    <div className="eta-grid">
      <div>
        <span className="label">ETA</span>
        <strong>{trip.driverLat === null ? "Waiting for driver's location..." : formatEta(trip.etaMinutes)}</strong>
      </div>
      <div>
        <span className="label">Distance</span>
        <strong>{formatDistance(trip.distanceMeters)}</strong>
      </div>
    </div>
  );
}
