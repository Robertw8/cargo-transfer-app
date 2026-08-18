import { Socket } from 'socket.io-client';
import { ChatMessage } from '../types/chat';

export function joinChatAsClient(socket: Socket, publicToken: string): void {
  socket.emit('chat:join_as_client', { publicToken });
}

export function sendClientMessage(socket: Socket, publicToken: string, text: string): void {
  socket.emit('chat:send_client_message', { publicToken, text });
}

export function markReadAsClient(socket: Socket, publicToken: string): void {
  socket.emit('chat:mark_read_as_client', { publicToken });
}

export function sendClientTyping(socket: Socket, publicToken: string, isTyping: boolean): void {
  socket.emit('chat:typing', { publicToken, senderType: 'client', isTyping });
}

export function onNewMessage(socket: Socket, handler: (message: ChatMessage) => void): void {
  socket.on('chat:new_message', handler);
}

export function onTyping(socket: Socket, handler: (payload: { senderType: 'driver' | 'client'; isTyping: boolean }) => void): void {
  socket.on('chat:typing', handler);
}

export function onReadUpdated(socket: Socket, handler: (payload: { tripId: string; readByDriver: boolean; readByClient: boolean }) => void): void {
  socket.on('chat:read_updated', handler);
}

export function onChatError(socket: Socket, handler: (payload: { error: string; message: string }) => void): void {
  socket.on('chat:error', handler);
}
