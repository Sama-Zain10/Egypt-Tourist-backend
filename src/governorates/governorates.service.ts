import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Governorate } from './schemas/governorate.schema.js';
import { CreateGovernorateDto } from './dto/create-governorate.dto.js';
import { UpdateGovernorateDto } from './dto/update-governorate.dto.js';

@Injectable()
export class GovernoratesService {
  constructor(
    @InjectModel(Governorate.name)
    private readonly governorateModel: Model<Governorate>,
  ) {}

  async create(dto: CreateGovernorateDto) {
    try {
      return await this.governorateModel.create(dto);
    } catch (error: any) {
      if (error?.code === 11000) throw new ConflictException('Governorate slug already exists');
      throw error;
    }
  }

  findAll() {
    return this.governorateModel.find().sort({ sortOrder: 1, createdAt: -1 }).exec();
  }

  async findOne(id: string) {
    const governorate = await this.governorateModel.findById(id).exec();
    if (!governorate) throw new NotFoundException('Governorate not found');
    return governorate;
  }

  async update(id: string, dto: UpdateGovernorateDto) {
    try {
      const governorate = await this.governorateModel
        .findByIdAndUpdate(id, { $set: dto }, { new: true, runValidators: true })
        .exec();
      if (!governorate) throw new NotFoundException('Governorate not found');
      return governorate;
    } catch (error: any) {
      if (error?.code === 11000) throw new ConflictException('Governorate slug already exists');
      throw error;
    }
  }

  async remove(id: string) {
    const governorate = await this.governorateModel.findByIdAndDelete(id).exec();
    if (!governorate) throw new NotFoundException('Governorate not found');
    return { success: true, message: 'Governorate deleted successfully' };
  }
}