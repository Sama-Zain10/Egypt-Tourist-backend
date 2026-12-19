import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { DatabaseModule } from '../database/database.module.js';
import { CommonController } from './common.controller.js';
import { CommonService } from './common.service.js';
import { AllExceptionsFilter } from './filters/all-exceptions.filter.js';

@Module({
  imports: [DatabaseModule],
  controllers: [CommonController],
  providers: [CommonService, { provide: APP_FILTER, useClass: AllExceptionsFilter }],
})
export class CommonModule {}
