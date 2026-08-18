import { Controller, Get, Param } from '@nestjs/common';
import { PublicTripsService } from './public-trips.service';

@Controller('public/trips')
export class PublicTripsController {
  constructor(private readonly publicTripsService: PublicTripsService) {}

  @Get(':publicToken')
  getPublicTrip(@Param('publicToken') publicToken: string) {
    return this.publicTripsService.getPublicTrip(publicToken);
  }
}
