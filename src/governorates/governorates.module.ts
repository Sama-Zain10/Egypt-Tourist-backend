import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { GovernoratesService } from './governorates.service.js';
import { GovernoratesController } from './governorates.controller.js';
import { Governorate, GovernorateSchema } from './schemas/governorate.schema.js';

@Module({
  imports: [MongooseModule.forFeature([{ name: Governorate.name, schema: GovernorateSchema }])],
  controllers: [GovernoratesController],
  providers: [GovernoratesService],
  exports: [GovernoratesService],
})
export class GovernoratesModule {}