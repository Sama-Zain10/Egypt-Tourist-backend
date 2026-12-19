import {
  ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';

interface Normalized {
  status: number;
  code: string;
  message: string;
  details?: unknown;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exceptions');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<{ id?: string; method: string; originalUrl?: string; url: string }>();
    const res = ctx.getResponse<{ status(code: number): { json(body: unknown): void } }>();

    const correlationId = req.id ?? randomUUID();
    const { status, code, message, details } = this.normalize(exception);
    const path = String(req.originalUrl ?? req.url).split('?')[0];

    if (status >= 500) {
      this.logger.error(
        `[${correlationId}] ${req.method} ${path} -> ${status} ${code}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    res.status(status).json({ code, message, details, correlationId });
  }

  private normalize(exception: unknown): Normalized {
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const base = HttpStatus[status] ?? 'ERROR';
      const r = exception.getResponse();
      if (typeof r === 'string') return { status, code: base, message: r };

      const o = r as { code?: string; message?: string | string[]; details?: unknown };
      const isList = Array.isArray(o.message);
      const message =
        typeof o.message === 'string' && o.message ? o.message : isList ? 'Request failed' : exception.message;
      return {
        status,
        code: o.code ?? base,
        message,
        details: o.details ?? (isList ? o.message : undefined),
      };
    }

    const e = exception as {
      name?: string;
      code?: number;
      status?: number;
      keyValue?: Record<string, unknown>;
      errors?: Record<string, { message?: string }>;
    };

    if (e?.code === 11000) {
      return {
        status: 409,
        code: 'DUPLICATE_KEY',
        message: 'A record with the same unique value already exists',
        details: { fields: Object.keys(e.keyValue ?? {}) },
      };
    }
    if (e?.name === 'CastError') {
      return { status: 400, code: 'INVALID_ID', message: 'Invalid identifier' };
    }
    if (e?.name === 'ValidationError' && e.errors) {
      return {
        status: 400,
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        details: Object.entries(e.errors).map(([field, v]) => ({ field, messages: [v?.message ?? 'invalid'] })),
      };
    }
    if (typeof e?.status === 'number' && e.status >= 400 && e.status < 500) {
      return { status: e.status, code: HttpStatus[e.status] ?? 'BAD_REQUEST', message: 'Bad request' };
    }

    return { status: 500, code: 'INTERNAL_ERROR', message: 'Unexpected server error' };
  }
}
