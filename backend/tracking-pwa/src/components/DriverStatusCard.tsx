import { ConnectionStatus } from './ConnectionStatus';
import { PublicTrip } from '../types/trip';

export function DriverStatusCard({ trip }: { trip: PublicTrip }) {
  const lastUpdated = new Date(trip.updatedAt);
  const stale = Date.now() - lastUpdated.getTime() > 60_000;

  return (
    <div className="status-card">
      <div className="status-row">
        <span className={`status-badge ${trip.status}`}>{trip.status}</span>
        <ConnectionStatus />
      </div>
      <p>Last update: {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</p>
      {trip.meetingAddress ? <p>Meeting point: {trip.meetingAddress}</p> : null}
      {stale ? <div className="warning">Driver location has not updated recently.</div> : null}
    </div>
  );
}
