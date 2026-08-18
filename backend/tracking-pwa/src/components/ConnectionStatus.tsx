import { useTripStore } from '../store/tripStore';

export function ConnectionStatus() {
  const status = useTripStore((state) => state.connectionStatus);
  return <span className={`connection ${status}`}>{status}</span>;
}
