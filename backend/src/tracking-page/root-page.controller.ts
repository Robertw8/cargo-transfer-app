import { Controller, Get, Header, Query } from '@nestjs/common';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

@Controller()
export class RootPageController {
  @Get()
  @Header('Content-Type', 'text/html; charset=utf-8')
  getRootPage(@Query('token') token?: string): string {
    const pwaIndexPath = join(process.cwd(), 'tracking-pwa', 'dist', 'index.html');
    if (existsSync(pwaIndexPath)) {
      return readFileSync(pwaIndexPath, 'utf8');
    }

    const target = token ? `/track/${encodeURIComponent(token)}` : '/track/offline';
    return `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><script>location.replace(${JSON.stringify(target)});</script>`;
  }
}
