import { Controller, Get, Header, Query } from '@nestjs/common';

@Controller('manifest.webmanifest')
export class ManifestController {
  @Get()
  @Header('Content-Type', 'application/manifest+json; charset=utf-8')
  getManifest(@Query('token') token?: string) {
    const startUrl = token ? `/track/${encodeURIComponent(token)}` : '/track/offline';

    return {
      name: 'Cargo Transfer Tracking',
      short_name: 'Transfer Track',
      description: "Track your driver's live location and arrival time",
      start_url: startUrl,
      scope: '/',
      display: 'standalone',
      orientation: 'portrait',
      theme_color: '#111827',
      background_color: '#ffffff',
      icons: [
        {
          src: '/icons/icon-192.png',
          sizes: '192x192',
          type: 'image/png'
        },
        {
          src: '/icons/icon-512.png',
          sizes: '512x512',
          type: 'image/png'
        },
        {
          src: '/icons/maskable-icon-512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable'
        }
      ]
    };
  }
}
