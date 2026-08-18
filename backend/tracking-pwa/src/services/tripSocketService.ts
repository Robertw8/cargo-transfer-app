import { io, Socket } from 'socket.io-client';
import { PublicTrip } from '../types/trip';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || window.location.origin;

export function connectTripSocket(): Socket {
  return io(SOCKET_URL, {
    transports: ['websocket', 'polling'],
    reconnection: true
  });
}

export function joinTrip(socket: Socket, publicToken: string): void {
  socket.emit('trip:join', { publicToken });
}

export function onTripSnapshot(socket: Socket, handler: (trip: PublicTrip) => void): void {
  socket.on('trip:snapshot', handler);
}

export function onLocationUpdated(socket: Socket, handler: (trip: Partial<PublicTrip>) => void): void {
  socket.on('trip:location_updated', handler);
}

export function onTripCompleted(socket: Socket, handler: (trip: Partial<PublicTrip>) => void): void {
  socket.on('trip:completed', handler);
}

export function onTripCancelled(socket: Socket, handler: (trip: Partial<PublicTrip>) => void): void {
  socket.on('trip:cancelled', handler);
}

export function onTripExpired(socket: Socket, handler: (trip: Partial<PublicTrip>) => void): void {
  socket.on('trip:expired', handler);
}

export function disconnectTripSocket(socket: Socket | null): void {
  socket?.disconnect();
}
