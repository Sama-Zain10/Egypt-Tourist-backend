import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';

@Injectable()
export class CommonService {
  constructor(private readonly database: DatabaseService) {}

  /** liveness: العملية شغالة (من غير DB) */
  live() {
    return { status: 'ok', uptimeSeconds: Math.round(process.uptime()), time: new Date().toISOString() };
  }

  /** readiness: الداتابيز بترد */
  async health() {
    if (!(await this.database.ping())) {
      throw new ServiceUnavailableException({
        code: 'DB_DOWN',
        message: 'Database is unreachable',
        details: { database: 'down' },
      });
    }
    return { ...this.live(), database: 'up' };
  }
}
