import { Module } from '@nestjs/common';
import { PublicTripsController } from './public-trips.controller';
import { PublicTripsService } from './public-trips.service';

@Module({
  controllers: [PublicTripsController],
  providers: [PublicTripsService],
  exports: [PublicTripsService]
})
export class PublicTripsModule {}
