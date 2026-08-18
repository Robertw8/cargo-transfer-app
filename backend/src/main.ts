import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { ValidationError } from 'class-validator';
import { existsSync } from 'fs';
import { join } from 'path';
import * as express from 'express';
import { AppModule } from './app.module';
import { ErrorCode } from './common/errors/error-codes';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { AppSocketIoAdapter } from './common/socket-io.adapter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const corsOrigins = configService
    .get<string>('CORS_ORIGINS', '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  const allowedOrigins = corsOrigins.length > 0 ? corsOrigins : true;

  app.enableCors({
    origin: allowedOrigins,
    credentials: true
  });
  app.useWebSocketAdapter(new AppSocketIoAdapter(app, allowedOrigins));

  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true
      },
      exceptionFactory: (errors: ValidationError[]) =>
        new BadRequestException({
          error: getValidationErrorCode(errors),
          message: flattenValidationErrors(errors)
        })
    })
  );

  const port = configService.get<number>('PORT', 3000);
  const pwaDistPath = join(process.cwd(), 'tracking-pwa', 'dist');
  if (existsSync(pwaDistPath)) {
    app.use('/assets', express.static(join(pwaDistPath, 'assets')));
    app.use('/icons', express.static(join(pwaDistPath, 'icons')));
    app.use('/registerSW.js', express.static(join(pwaDistPath, 'registerSW.js')));
    app.use('/sw.js', express.static(join(pwaDistPath, 'sw.js')));
    app.use('/workbox-e4022e15.js', express.static(join(pwaDistPath, 'workbox-e4022e15.js')));
  }
  await app.listen(port);
}

function getValidationErrorCode(errors: ValidationError[]): ErrorCode {
  const hasCoordinateError = errors.some((error) =>
    ['meetingLat', 'meetingLng', 'lat', 'lng'].includes(error.property)
  );

  return hasCoordinateError ? ErrorCode.INVALID_COORDINATES : ErrorCode.VALIDATION_ERROR;
}

function flattenValidationErrors(errors: ValidationError[]): string {
  const messages = errors.flatMap((error) => Object.values(error.constraints ?? {}));
  return messages.length > 0 ? messages.join('; ') : 'Validation failed.';
}

void bootstrap();
