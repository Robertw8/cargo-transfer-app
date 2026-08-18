import { PublicTrip } from '../types/trip';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export async function getPublicTrip(publicToken: string): Promise<PublicTrip> {
  const response = await fetch(`${API_BASE_URL}/public/trips/${encodeURIComponent(publicToken)}`);
  if (response.status === 404) throw new Error('TRIP_NOT_FOUND');
  if (!response.ok) throw new Error('Failed to load trip.');
  return (await response.json()) as PublicTrip;
}
