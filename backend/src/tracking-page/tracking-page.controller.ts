import { Controller, Get, Header, Param } from '@nestjs/common';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { renderTrackingPage } from './tracking-page.template';

@Controller('track')
export class TrackingPageController {
  @Get(':publicToken')
  @Header('Content-Type', 'text/html; charset=utf-8')
  getTrackingPage(@Param('publicToken') publicToken: string): string {
    const pwaIndexPath = join(process.cwd(), 'tracking-pwa', 'dist', 'index.html');
    if (existsSync(pwaIndexPath)) {
      const manifestHref = `/manifest.webmanifest?token=${encodeURIComponent(publicToken)}`;
      return readFileSync(pwaIndexPath, 'utf8').replace(
        /href="\/manifest\.webmanifest"/g,
        `href="${manifestHref}"`
      );
    }

    return renderTrackingPage(publicToken);
  }
}
