import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CommonService } from './common.service.js';

@ApiTags('health')
@Controller('health')
export class CommonController {
  constructor(private readonly common: CommonService) {}

  @Get() health() { return this.common.health(); }
  @Get('live') live() { return this.common.live(); }
}
