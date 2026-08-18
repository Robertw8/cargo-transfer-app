import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
import { JoinClientChatDto } from './dto/join-client-chat.dto';
import { JoinDriverChatDto } from './dto/join-driver-chat.dto';
import { MarkReadClientDto } from './dto/mark-read-client.dto';
import { MarkReadDriverDto } from './dto/mark-read-driver.dto';
import { SendClientMessageDto } from './dto/send-client-message.dto';
import { SendDriverMessageDto } from './dto/send-driver-message.dto';
import { TypingDto } from './dto/typing.dto';

@WebSocketGateway()
export class ChatGateway {
  @WebSocketServer()
  server: Server;

  constructor(private readonly chatService: ChatService) {}

  @SubscribeMessage('chat:join_as_client')
  async joinAsClient(@MessageBody() payload: JoinClientChatDto, @ConnectedSocket() socket: Socket) {
    try {
      const trip = await this.chatService.getTripByPublicTokenOrThrow(payload.publicToken);
      await socket.join(this.getRoomName(trip.publicToken));
      socket.emit('chat:joined', {
        role: 'client',
        publicToken: trip.publicToken
      });
      socket.emit('chat:snapshot', await this.chatService.getPublicMessages(trip.publicToken));
    } catch (error) {
      this.emitError(socket, error);
    }
  }

  @SubscribeMessage('chat:join_as_driver')
  async joinAsDriver(@MessageBody() payload: JoinDriverChatDto, @ConnectedSocket() socket: Socket) {
    try {
      const trip = await this.chatService.getTripByIdOrThrow(payload.tripId);
      this.chatService.validateDriverAccess(trip, payload.driverId, payload.driverSecret);
      await socket.join(this.getRoomName(trip.publicToken));
      socket.emit('chat:joined', {
        role: 'driver',
        tripId: trip.id
      });
      socket.emit('chat:snapshot', await this.chatService.getDriverMessages(trip.id, payload.driverId, payload.driverSecret));
    } catch (error) {
      this.emitError(socket, error);
    }
  }

  @SubscribeMessage('chat:send_client_message')
  async sendClientMessage(@MessageBody() payload: SendClientMessageDto, @ConnectedSocket() socket: Socket) {
    try {
      const result = await this.chatService.sendClientMessage(payload);
      this.server.to(this.getRoomName(result.publicToken)).emit('chat:new_message', result.message);
    } catch (error) {
      this.emitError(socket, error);
    }
  }

  @SubscribeMessage('chat:send_driver_message')
  async sendDriverMessage(@MessageBody() payload: SendDriverMessageDto, @ConnectedSocket() socket: Socket) {
    try {
      const result = await this.chatService.sendDriverMessage(payload);
      this.server.to(this.getRoomName(result.publicToken)).emit('chat:new_message', result.message);
    } catch (error) {
      this.emitError(socket, error);
    }
  }

  @SubscribeMessage('chat:mark_read_as_client')
  async markReadAsClient(@MessageBody() payload: MarkReadClientDto, @ConnectedSocket() socket: Socket) {
    try {
      const result = await this.chatService.markReadAsClient(payload.publicToken);
      this.server.to(this.getRoomName(result.publicToken)).emit('chat:read_updated', result.payload);
    } catch (error) {
      this.emitError(socket, error);
    }
  }

  @SubscribeMessage('chat:mark_read_as_driver')
  async markReadAsDriver(@MessageBody() payload: MarkReadDriverDto, @ConnectedSocket() socket: Socket) {
    try {
      const result = await this.chatService.markReadAsDriver(
        payload.tripId,
        payload.driverId,
        payload.driverSecret
      );
      this.server.to(this.getRoomName(result.publicToken)).emit('chat:read_updated', result.payload);
    } catch (error) {
      this.emitError(socket, error);
    }
  }

  @SubscribeMessage('chat:typing')
  async typing(@MessageBody() payload: TypingDto, @ConnectedSocket() socket: Socket) {
    try {
      if (payload.senderType === 'client') {
        if (!payload.publicToken) {
          throw new Error('publicToken is required.');
        }
        const trip = await this.chatService.validateTypingAsClient(payload.publicToken);
        socket.to(this.getRoomName(trip.publicToken)).emit('chat:typing', {
          senderType: 'client',
          isTyping: payload.isTyping
        });
        return;
      }

      if (!payload.tripId || !payload.driverId || !payload.driverSecret) {
        throw new Error('tripId, driverId and driverSecret are required.');
      }

      const trip = await this.chatService.validateTypingAsDriver(
        payload.tripId,
        payload.driverId,
        payload.driverSecret
      );
      socket.to(this.getRoomName(trip.publicToken)).emit('chat:typing', {
        senderType: 'driver',
        isTyping: payload.isTyping
      });
    } catch (error) {
      this.emitError(socket, error);
    }
  }

  private getRoomName(publicToken: string): string {
    return `chat:${publicToken}`;
  }

  private emitError(socket: Socket, error: unknown): void {
    const response =
      typeof error === 'object' &&
      error !== null &&
      'getResponse' in error &&
      typeof error.getResponse === 'function'
        ? error.getResponse()
        : null;

    if (typeof response === 'object' && response !== null && 'error' in response) {
      socket.emit('chat:error', response);
      return;
    }

    socket.emit('chat:error', {
      error: 'VALIDATION_ERROR',
      message: error instanceof Error ? error.message : 'Chat request failed.'
    });
  }
}
