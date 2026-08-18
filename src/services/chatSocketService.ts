import { io, Socket } from 'socket.io-client';
import { ChatMessage, ChatReadUpdated } from '../types/chat';

const SOCKET_URL = 'http://localhost:3000';

type DriverJoinPayload = {
  tripId: string;
  driverId: string;
  driverSecret: string;
};

export type ChatSocketHandlers = {
  onConnect: () => void;
  onDisconnect: () => void;
  onReconnectAttempt: () => void;
  onMessage: (message: ChatMessage) => void;
  onReadUpdated: (payload: ChatReadUpdated) => void;
  onTyping: (payload: { senderType: 'driver' | 'client'; isTyping: boolean }) => void;
  onError: (message: string) => void;
};

export function createDriverChatSocket(
  payload: DriverJoinPayload,
  handlers: ChatSocketHandlers
): Socket {
  const socket = io(SOCKET_URL, {
    transports: ['websocket', 'polling'],
    reconnection: true
  });

  socket.on('connect', () => {
    handlers.onConnect();
    socket.emit('chat:join_as_driver', payload);
    socket.emit('chat:mark_read_as_driver', payload);
  });
  socket.io.on('reconnect_attempt', handlers.onReconnectAttempt);
  socket.on('disconnect', handlers.onDisconnect);
  socket.on('chat:new_message', handlers.onMessage);
  socket.on('chat:read_updated', handlers.onReadUpdated);
  socket.on('chat:typing', handlers.onTyping);
  socket.on('chat:error', (error: { message?: string }) => {
    handlers.onError(error.message ?? 'Chat request failed.');
  });

  return socket;
}
