import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module.js';
import { CommonController } from './common.controller.js';
import { CommonService } from './common.service.js';

@Module({
  imports: [DatabaseModule],
  controllers: [CommonController],
  providers: [CommonService],
})
export class CommonModule {}
