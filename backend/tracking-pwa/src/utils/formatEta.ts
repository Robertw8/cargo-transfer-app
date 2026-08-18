export function formatEta(value: number | null): string {
  if (value === null) return 'ETA unavailable';
  return value <= 1 ? 'Arriving in 1 min' : `Arriving in ${Math.round(value)} min`;
}
