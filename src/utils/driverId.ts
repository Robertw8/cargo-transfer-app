export function createDriverId(): string {
  const randomPart = Math.random().toString(36).slice(2, 12);
  return `driver_${Date.now().toString(36)}_${randomPart}`;
}
