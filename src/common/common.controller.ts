import { Controller, Get } from '@nestjs/common';
import { CommonService } from './common.service.js';

@Controller('health')
export class CommonController {
  constructor(private readonly common: CommonService) {}

  @Get()
  health() {
    return this.common.health();
  }
}
