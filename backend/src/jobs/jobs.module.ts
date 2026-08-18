import { Module } from '@nestjs/common';
import { TripsModule } from '../trips/trips.module';
import { ExpireTripsJob } from './expire-trips.job';

@Module({
  imports: [TripsModule],
  providers: [ExpireTripsJob]
})
export class JobsModule {}
