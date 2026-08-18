export function formatDistance(distanceMeters: number | null): string {
  if (distanceMeters === null) {
    return 'Distance unavailable';
  }

  if (distanceMeters < 1000) {
    return `${Math.round(distanceMeters)} m`;
  }

  return `${(distanceMeters / 1000).toFixed(1)} km`;
}

export function formatEta(etaMinutes: number | null): string {
  if (etaMinutes === null) {
    return 'ETA unavailable';
  }

  if (etaMinutes <= 1) {
    return 'Arriving in 1 min';
  }

  return `Arriving in ${Math.round(etaMinutes)} min`;
}

export function isStaleUpdate(updatedAt: string | null): boolean {
  if (!updatedAt) {
    return true;
  }

  return Date.now() - new Date(updatedAt).getTime() > 20000;
}
