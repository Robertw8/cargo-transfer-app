export function formatDistance(value: number | null): string {
  if (value === null) return 'Distance unavailable';
  if (value < 1000) return `${Math.round(value)} m`;
  return `${(value / 1000).toFixed(1)} km`;
}
