import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';

@Injectable()
export class CommonService {
  constructor(private readonly database: DatabaseService) {}

  async health() {
    const dbUp = await this.database.ping();
    if (!dbUp) {
      throw new ServiceUnavailableException({
        status: 'error',
        database: 'down',
        time: new Date().toISOString(),
      });
    }
    return { status: 'ok', database: 'up', time: new Date().toISOString() };
  }
}
