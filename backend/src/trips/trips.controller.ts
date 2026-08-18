import { Body, Controller, Param, Patch, Post } from '@nestjs/common';
import { CancelTripDto } from './dto/cancel-trip.dto';
import { CompleteTripDto } from './dto/complete-trip.dto';
import { CreateTripDto } from './dto/create-trip.dto';
import { UpdateDriverLocationDto } from './dto/update-driver-location.dto';
import { TripsGateway } from './trips.gateway';
import { TripsService } from './trips.service';

@Controller('trips')
export class TripsController {
  constructor(
    private readonly tripsService: TripsService,
    private readonly tripsGateway: TripsGateway
  ) {}

  @Post()
  createTrip(@Body() dto: CreateTripDto) {
    return this.tripsService.createTrip(dto);
  }

  @Patch(':id/location')
  async updateDriverLocation(@Param('id') id: string, @Body() dto: UpdateDriverLocationDto) {
    const result = await this.tripsService.updateDriverLocation(id, dto);
    this.tripsGateway.emitLocationUpdated(result.publicToken, {
      tripId: result.tripId,
      driverLat: result.driverLat,
      driverLng: result.driverLng,
      etaMinutes: result.etaMinutes,
      distanceMeters: result.distanceMeters,
      updatedAt: result.updatedAt
    });

    return {
      success: result.success,
      tripId: result.tripId,
      driverLat: result.driverLat,
      driverLng: result.driverLng,
      etaMinutes: result.etaMinutes,
      distanceMeters: result.distanceMeters,
      updatedAt: result.updatedAt
    };
  }

  @Patch(':id/complete')
  async completeTrip(@Param('id') id: string, @Body() dto: CompleteTripDto) {
    const result = await this.tripsService.completeTrip(id, dto);
    this.tripsGateway.emitCompleted(result.publicToken, {
      success: result.success,
      status: result.status,
      completedAt: result.completedAt
    });

    return {
      success: result.success,
      status: result.status,
      completedAt: result.completedAt
    };
  }

  @Patch(':id/cancel')
  async cancelTrip(@Param('id') id: string, @Body() dto: CancelTripDto) {
    const result = await this.tripsService.cancelTrip(id, dto);
    this.tripsGateway.emitCancelled(result.publicToken, {
      success: result.success,
      status: result.status
    });

    return {
      success: result.success,
      status: result.status
    };
  }
}
