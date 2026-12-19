import { Logger } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

const SAFE_ID = /^[A-Za-z0-9_-]{8,64}$/;
const logger = new Logger('HTTP');

/** بيحط request-id، وبيسجل سطر واحد لكل request: method + path + status + المدة */
export function requestContext(req: any, res: any, next: () => void) {
  const incoming = req.headers['x-request-id'];
  const id = typeof incoming === 'string' && SAFE_ID.test(incoming) ? incoming : randomUUID();
  req.id = id;
  res.setHeader('X-Request-Id', id);

  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const path = String(req.originalUrl ?? req.url).split('?')[0]; // من غير query (ممكن فيها إحداثيات)
    if (path.includes('/health')) return;
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    const line = `[${id}] ${req.method} ${path} ${res.statusCode} ${ms.toFixed(0)}ms`;
    if (res.statusCode >= 500) logger.error(line);
    else logger.log(line);
  });
  next();
}
