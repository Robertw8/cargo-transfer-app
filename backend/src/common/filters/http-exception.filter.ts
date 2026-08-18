import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus
} from '@nestjs/common';
import { Response } from 'express';
import { ErrorCode } from '../errors/error-codes';

type StructuredError = {
  error?: string;
  message?: string | string[];
};

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse() as string | StructuredError;

      if (typeof body === 'object' && body !== null && body.error) {
        response.status(status).json({
          error: body.error,
          message: normalizeMessage(body.message)
        });
        return;
      }

      response.status(status).json({
        error: status === HttpStatus.BAD_REQUEST ? ErrorCode.VALIDATION_ERROR : 'HTTP_ERROR',
        message: normalizeMessage(typeof body === 'string' ? body : body.message)
      });
      return;
    }

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      error: 'INTERNAL_SERVER_ERROR',
      message: 'Internal server error'
    });
  }
}

function normalizeMessage(message: string | string[] | undefined): string {
  if (Array.isArray(message)) {
    return message.join('; ');
  }

  return message ?? 'Request failed';
}
