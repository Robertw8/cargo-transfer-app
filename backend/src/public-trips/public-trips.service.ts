import { Injectable, NotFoundException } from '@nestjs/common';
import { TripStatus } from '@prisma/client';
import { ErrorCode } from '../common/errors/error-codes';
import { PrismaService } from '../prisma/prisma.service';
import { toPublicTrip } from '../trips/trip-presenter';

@Injectable()
export class PublicTripsService {
  constructor(private readonly prisma: PrismaService) {}

  async getPublicTrip(publicToken: string) {
    const trip = await this.prisma.trip.findUnique({
      where: { publicToken }
    });

    if (!trip) {
      throw new NotFoundException({
        error: ErrorCode.TRIP_NOT_FOUND,
        message: 'Trip was not found.'
      });
    }

    if (trip.status === TripStatus.active && trip.expiresAt < new Date()) {
      const expiredTrip = await this.prisma.trip.update({
        where: { id: trip.id },
        data: { status: TripStatus.expired }
      });

      return toPublicTrip(expiredTrip);
    }

    return toPublicTrip(trip);
  }

  async exists(publicToken: string): Promise<boolean> {
    const count = await this.prisma.trip.count({
      where: { publicToken }
    });

    return count > 0;
  }
}
