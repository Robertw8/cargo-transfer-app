import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
  ConflictException
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Trip, TripStatus } from '@prisma/client';
import { ErrorCode } from '../common/errors/error-codes';
import { generateToken } from '../common/utils/generate-token';
import { EtaService } from '../eta/eta.service';
import { PrismaService } from '../prisma/prisma.service';
import { CancelTripDto } from './dto/cancel-trip.dto';
import { CompleteTripDto } from './dto/complete-trip.dto';
import { CreateTripDto } from './dto/create-trip.dto';
import { UpdateDriverLocationDto } from './dto/update-driver-location.dto';

@Injectable()
export class TripsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly etaService: EtaService
  ) {}

  async createTrip(dto: CreateTripDto) {
    const publicToken = generateToken(24);
    const driverSecret = generateToken(32);
    const expirationHours = this.configService.get<number>('TRIP_EXPIRATION_HOURS', 24);
    const expiresAt = new Date(Date.now() + expirationHours * 60 * 60 * 1000);
    const trackingBaseUrl = this.configService.get<string>(
      'CLIENT_TRACKING_BASE_URL',
      'https://domain.com/track'
    );

    const trip = await this.prisma.trip.create({
      data: {
        driverId: dto.driverId,
        driverSecret,
        publicToken,
        meetingLat: dto.meetingLat,
        meetingLng: dto.meetingLng,
        meetingAddress: dto.meetingAddress,
        expiresAt
      }
    });

    return {
      id: trip.id,
      publicToken: trip.publicToken,
      driverSecret: trip.driverSecret,
      trackingUrl: `${trackingBaseUrl}/${trip.publicToken}`,
      status: trip.status,
      expiresAt: trip.expiresAt.toISOString()
    };
  }

  async updateDriverLocation(id: string, dto: UpdateDriverLocationDto) {
    const trip = await this.getTripOrThrow(id);
    this.validateDriverAccess(trip, dto.driverId, dto.driverSecret);
    this.assertActive(trip);
    await this.expireIfNeededOrThrow(trip);

    const eta = this.etaService.calculate({
      driverLat: dto.lat,
      driverLng: dto.lng,
      meetingLat: trip.meetingLat,
      meetingLng: trip.meetingLng
    });

    const updatedTrip = await this.prisma.trip.update({
      where: { id },
      data: {
        driverLat: dto.lat,
        driverLng: dto.lng,
        distanceMeters: eta.distanceMeters,
        etaMinutes: eta.etaMinutes
      }
    });

    return {
      success: true,
      tripId: updatedTrip.id,
      publicToken: updatedTrip.publicToken,
      driverLat: updatedTrip.driverLat,
      driverLng: updatedTrip.driverLng,
      etaMinutes: updatedTrip.etaMinutes,
      distanceMeters: updatedTrip.distanceMeters,
      updatedAt: updatedTrip.updatedAt.toISOString()
    };
  }

  async completeTrip(id: string, dto: CompleteTripDto) {
    const trip = await this.getTripOrThrow(id);
    this.validateDriverAccess(trip, dto.driverId, dto.driverSecret);
    this.assertActive(trip);

    const updatedTrip = await this.prisma.trip.update({
      where: { id },
      data: {
        status: TripStatus.completed,
        completedAt: new Date()
      }
    });

    return {
      success: true,
      publicToken: updatedTrip.publicToken,
      status: updatedTrip.status,
      completedAt: updatedTrip.completedAt?.toISOString()
    };
  }

  async cancelTrip(id: string, dto: CancelTripDto) {
    const trip = await this.getTripOrThrow(id);
    this.validateDriverAccess(trip, dto.driverId, dto.driverSecret);
    this.assertActive(trip);

    const updatedTrip = await this.prisma.trip.update({
      where: { id },
      data: {
        status: TripStatus.cancelled
      }
    });

    return {
      success: true,
      publicToken: updatedTrip.publicToken,
      status: updatedTrip.status
    };
  }

  async getTripOrThrow(id: string): Promise<Trip> {
    const trip = await this.prisma.trip.findUnique({
      where: { id }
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

  assertActive(trip: Trip): void {
    if (trip.status !== TripStatus.active) {
      throw new ConflictException({
        error: ErrorCode.TRIP_NOT_ACTIVE,
        message: 'Trip is not active.'
      });
    }
  }

  async expireIfNeededOrThrow(trip: Trip): Promise<void> {
    if (trip.expiresAt >= new Date()) {
      return;
    }

    await this.prisma.trip.update({
      where: { id: trip.id },
      data: { status: TripStatus.expired }
    });

    throw new ConflictException({
      error: ErrorCode.TRIP_EXPIRED,
      message: 'Trip has expired.'
    });
  }
}
