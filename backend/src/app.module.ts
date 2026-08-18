import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ChatModule } from './chat/chat.module';
import { EtaModule } from './eta/eta.module';
import { JobsModule } from './jobs/jobs.module';
import { PrismaModule } from './prisma/prisma.module';
import { PublicTripsModule } from './public-trips/public-trips.module';
import { TrackingPageModule } from './tracking-page/tracking-page.module';
import { TripsModule } from './trips/trips.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true
    }),
    ScheduleModule.forRoot(),
    PrismaModule,
    EtaModule,
    PublicTripsModule,
    TrackingPageModule,
    ChatModule,
    TripsModule,
    JobsModule
  ]
})
export class AppModule {}
