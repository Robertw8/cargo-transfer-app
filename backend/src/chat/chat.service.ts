import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException
} from '@nestjs/common';
import { ChatMessage, ChatSenderType, Trip, TripStatus } from '@prisma/client';
import { ErrorCode } from '../common/errors/error-codes';
import { PrismaService } from '../prisma/prisma.service';
import { SendClientMessageDto } from './dto/send-client-message.dto';
import { SendDriverMessageDto } from './dto/send-driver-message.dto';
import { ChatMessageResponse } from './types/chat-message-response.type';
import { ChatSender } from './types/chat-sender.type';

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;
const MAX_MESSAGE_LENGTH = 1000;
const RATE_LIMIT_COUNT = 20;
const RATE_LIMIT_WINDOW_MS = 60_000;

@Injectable()
export class ChatService {
  private readonly rateLimitBuckets = new Map<string, number[]>();

  constructor(private readonly prisma: PrismaService) {}

  async getPublicMessages(publicToken: string, limit?: number, before?: string) {
    const trip = await this.getTripByPublicTokenOrThrow(publicToken);
    return {
      messages: await this.getMessagesForTrip(trip.id, limit, before)
    };
  }

  async getDriverMessages(
    tripId: string,
    driverId: string,
    driverSecret: string,
    limit?: number,
    before?: string
  ) {
    const trip = await this.getTripByIdOrThrow(tripId);
    this.validateDriverAccess(trip, driverId, driverSecret);
    return {
      messages: await this.getMessagesForTrip(trip.id, limit, before)
    };
  }

  async getTripByPublicTokenOrThrow(publicToken: string): Promise<Trip> {
    const trip = await this.prisma.trip.findUnique({
      where: { publicToken }
    });

    if (!trip) {
      throw new NotFoundException({
        error: ErrorCode.TRIP_NOT_FOUND,
        message: 'Trip was not found.'
      });
    }

    return trip;
  }

  async getTripByIdOrThrow(tripId: string): Promise<Trip> {
    const trip = await this.prisma.trip.findUnique({
      where: { id: tripId }
    });

    if (!trip) {
      throw new NotFoundException({
        error: ErrorCode.TRIP_NOT_FOUND,
        message: 'Trip was not found.'
      });
    }

    return trip;
  }

  validateDriverAccess(trip: Trip, driverId: string, driverSecret: string): void {
    if (trip.driverId !== driverId) {
      throw new ForbiddenException({
        error: ErrorCode.FORBIDDEN,
        message: 'Driver is not allowed to access this trip.'
      });
    }

    if (trip.driverSecret !== driverSecret) {
      throw new UnauthorizedException({
        error: ErrorCode.INVALID_DRIVER_SECRET,
        message: 'Invalid driver secret.'
      });
    }
  }

  async sendClientMessage(dto: SendClientMessageDto): Promise<{
    publicToken: string;
    message: ChatMessageResponse;
  }> {
    const trip = await this.getTripByPublicTokenOrThrow(dto.publicToken);
    this.assertTripActive(trip);
    const text = this.validateMessageText(dto.text);
    this.assertRateLimit(`${trip.publicToken}:client`);

    const message = await this.prisma.chatMessage.create({
      data: {
        tripId: trip.id,
        senderType: ChatSenderType.client,
        text,
        readByClient: true,
        readByDriver: false
      }
    });

    return {
      publicToken: trip.publicToken,
      message: toChatMessageResponse(message)
    };
  }

  async sendDriverMessage(dto: SendDriverMessageDto): Promise<{
    publicToken: string;
    message: ChatMessageResponse;
  }> {
    const trip = await this.getTripByIdOrThrow(dto.tripId);
    this.validateDriverAccess(trip, dto.driverId, dto.driverSecret);
    this.assertTripActive(trip);
    const text = this.validateMessageText(dto.text);
    this.assertRateLimit(`${trip.id}:driver`);

    const message = await this.prisma.chatMessage.create({
      data: {
        tripId: trip.id,
        senderType: ChatSenderType.driver,
        text,
        readByClient: false,
        readByDriver: true
      }
    });

    return {
      publicToken: trip.publicToken,
      message: toChatMessageResponse(message)
    };
  }

  async markReadAsClient(publicToken: string) {
    const trip = await this.getTripByPublicTokenOrThrow(publicToken);
    await this.prisma.chatMessage.updateMany({
      where: {
        tripId: trip.id,
        senderType: ChatSenderType.driver,
        readByClient: false
      },
      data: {
        readByClient: true
      }
    });

    return this.createReadUpdatedPayload(trip, true, true);
  }

  async markReadAsDriver(tripId: string, driverId: string, driverSecret: string) {
    const trip = await this.getTripByIdOrThrow(tripId);
    this.validateDriverAccess(trip, driverId, driverSecret);

    await this.prisma.chatMessage.updateMany({
      where: {
        tripId: trip.id,
        senderType: ChatSenderType.client,
        readByDriver: false
      },
      data: {
        readByDriver: true
      }
    });

    return this.createReadUpdatedPayload(trip, true, true);
  }

  async validateTypingAsClient(publicToken: string): Promise<Trip> {
    return this.getTripByPublicTokenOrThrow(publicToken);
  }

  async validateTypingAsDriver(
    tripId: string,
    driverId: string,
    driverSecret: string
  ): Promise<Trip> {
    const trip = await this.getTripByIdOrThrow(tripId);
    this.validateDriverAccess(trip, driverId, driverSecret);
    return trip;
  }

  private async getMessagesForTrip(
    tripId: string,
    requestedLimit = DEFAULT_LIMIT,
    before?: string
  ): Promise<ChatMessageResponse[]> {
    const limit = Math.min(Math.max(Number(requestedLimit) || DEFAULT_LIMIT, 1), MAX_LIMIT);
    const beforeDate = before ? await this.resolveBeforeDate(before) : undefined;

    const messages = await this.prisma.chatMessage.findMany({
      where: {
        tripId,
        ...(beforeDate ? { createdAt: { lt: beforeDate } } : {})
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: limit
    });

    return messages.reverse().map(toChatMessageResponse);
  }

  private async resolveBeforeDate(before: string): Promise<Date | undefined> {
    const parsedDate = new Date(before);
    if (!Number.isNaN(parsedDate.getTime())) {
      return parsedDate;
    }

    const message = await this.prisma.chatMessage.findUnique({
      where: { id: before }
    });

    return message?.createdAt;
  }

  private assertTripActive(trip: Trip): void {
    if (trip.status !== TripStatus.active) {
      throw new ConflictException({
        error: ErrorCode.TRIP_NOT_ACTIVE,
        message: 'Chat is closed because trip is not active.'
      });
    }
  }

  private validateMessageText(value: string): string {
    const text = typeof value === 'string' ? value.trim() : '';

    if (text.length === 0) {
      throw new BadRequestException({
        error: 'INVALID_MESSAGE_TEXT',
        message: 'Message text is required.'
      });
    }

    if (text.length > MAX_MESSAGE_LENGTH) {
      throw new BadRequestException({
        error: 'MESSAGE_TOO_LONG',
        message: 'Message cannot be longer than 1000 characters.'
      });
    }

    return text;
  }

  private assertRateLimit(key: string): void {
    const now = Date.now();
    const recent = (this.rateLimitBuckets.get(key) ?? []).filter(
      (timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS
    );

    if (recent.length >= RATE_LIMIT_COUNT) {
      throw new BadRequestException({
        error: 'RATE_LIMITED',
        message: 'Too many messages. Try again in a minute.'
      });
    }

    recent.push(now);
    this.rateLimitBuckets.set(key, recent);
  }

  private createReadUpdatedPayload(
    trip: Trip,
    readByDriver: boolean,
    readByClient: boolean
  ) {
    return {
      publicToken: trip.publicToken,
      payload: {
        tripId: trip.id,
        readByDriver,
        readByClient,
        updatedAt: new Date().toISOString()
      }
    };
  }
}

export function toChatMessageResponse(message: ChatMessage): ChatMessageResponse {
  return {
    id: message.id,
    tripId: message.tripId,
    senderType: message.senderType as ChatSender,
    text: message.text,
    createdAt: message.createdAt.toISOString(),
    readByDriver: message.readByDriver,
    readByClient: message.readByClient
  };
}
