import { Module } from '@nestjs/common';
import { EtaModule } from '../eta/eta.module';
import { PublicTripsModule } from '../public-trips/public-trips.module';
import { TripsController } from './trips.controller';
import { TripsGateway } from './trips.gateway';
import { TripsService } from './trips.service';

@Module({
  imports: [EtaModule, PublicTripsModule],
  controllers: [TripsController],
  providers: [TripsService, TripsGateway],
  exports: [TripsGateway, TripsService]
})
export class TripsModule {}
