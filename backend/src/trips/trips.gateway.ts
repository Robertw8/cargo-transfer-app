import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsException
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ErrorCode } from '../common/errors/error-codes';
import { PublicTripsService } from '../public-trips/public-trips.service';

type JoinTripPayload = {
  publicToken?: string;
};

@WebSocketGateway()
export class TripsGateway implements OnGatewayConnection {
  @WebSocketServer()
  server: Server;

  constructor(private readonly publicTripsService: PublicTripsService) {}

  handleConnection(): void {
    return;
  }

  @SubscribeMessage('trip:join')
  async handleJoinTrip(
    @MessageBody() payload: JoinTripPayload,
    @ConnectedSocket() client: Socket
  ) {
    if (!payload.publicToken) {
      throw new WsException({
        error: ErrorCode.VALIDATION_ERROR,
        message: 'publicToken is required.'
      });
    }

    const tripExists = await this.publicTripsService.exists(payload.publicToken);

    if (!tripExists) {
      throw new WsException({
        error: ErrorCode.TRIP_NOT_FOUND,
        message: 'Trip was not found.'
      });
    }

    await client.join(this.getRoomName(payload.publicToken));
    const snapshot = await this.publicTripsService.getPublicTrip(payload.publicToken);
    client.emit('trip:snapshot', snapshot);

    return { success: true };
  }

  emitLocationUpdated(publicToken: string, payload: unknown): void {
    this.server.to(this.getRoomName(publicToken)).emit('trip:location_updated', payload);
  }

  emitCompleted(publicToken: string, payload: unknown): void {
    this.server.to(this.getRoomName(publicToken)).emit('trip:completed', payload);
  }

  emitCancelled(publicToken: string, payload: unknown): void {
    this.server.to(this.getRoomName(publicToken)).emit('trip:cancelled', payload);
  }

  emitExpired(publicToken: string, payload: unknown): void {
    this.server.to(this.getRoomName(publicToken)).emit('trip:expired', payload);
  }

  private getRoomName(publicToken: string): string {
    return `trip:${publicToken}`;
  }
}
