import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { GovernoratesService } from './governorates.service.js';
import { CreateGovernorateDto } from './dto/create-governorate.dto.js';
import { UpdateGovernorateDto } from './dto/update-governorate.dto.js';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe.js';
import { ApiTags } from '@nestjs/swagger';
@ApiTags('Governorate')

@Controller('governorates')
export class GovernoratesController {
  constructor(private readonly governoratesService: GovernoratesService) {}

  @Post()
  create(@Body() dto: CreateGovernorateDto) {
    return this.governoratesService.create(dto);
  }

  @Get()
  findAll() {
    return this.governoratesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.governoratesService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: UpdateGovernorateDto) {
    return this.governoratesService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseObjectIdPipe) id: string) {
    return this.governoratesService.remove(id);
  }
}