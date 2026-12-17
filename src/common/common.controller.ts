import { Controller, Get } from '@nestjs/common';
import { CommonService } from './common.service.js';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Common')
@Controller('health')
export class CommonController {
  constructor(private readonly common: CommonService) {}

  @Get()
  health() {
    return this.common.health();
  }
}