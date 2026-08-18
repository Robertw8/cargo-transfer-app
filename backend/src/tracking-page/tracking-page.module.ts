import { Module } from '@nestjs/common';
import { ManifestController } from './manifest.controller';
import { RootPageController } from './root-page.controller';
import { TrackingPageController } from './tracking-page.controller';

@Module({
  controllers: [TrackingPageController, ManifestController, RootPageController]
})
export class TrackingPageModule {}
