import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { TripStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { toPublicTrip } from '../trips/trip-presenter';
import { TripsGateway } from '../trips/trips.gateway';

@Injectable()
export class ExpireTripsJob {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tripsGateway: TripsGateway
  ) {}

  @Cron(CronExpression.EVERY_10_MINUTES)
  async expireTrips(): Promise<void> {
    const expiredTrips = await this.prisma.trip.findMany({
      where: {
        status: TripStatus.active,
        expiresAt: {
          lt: new Date()
        }
      }
    });

    if (expiredTrips.length === 0) {
      return;
    }

    await this.prisma.trip.updateMany({
      where: {
        id: {
          in: expiredTrips.map((trip) => trip.id)
        }
      },
      data: {
        status: TripStatus.expired
      }
    });

    for (const trip of expiredTrips) {
      this.tripsGateway.emitExpired(trip.publicToken, {
        ...toPublicTrip({
          ...trip,
          status: TripStatus.expired
        }),
        status: TripStatus.expired
      });
    }
  }
}
