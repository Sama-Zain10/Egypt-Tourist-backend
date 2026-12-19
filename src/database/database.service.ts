import { Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import type { Connection } from 'mongoose';

@Injectable()
export class DatabaseService {
  constructor(
    @InjectConnection() private readonly connection: Connection,
  ) {}

  async ping(): Promise<boolean> {
    if (this.connection.readyState !== 1 || !this.connection.db) {
      return false;
    }

    try {
      await this.connection.db.admin().ping();
      return true;
    } catch {
      return false;
    }
  }
}
