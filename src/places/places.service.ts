import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';

import { Place } from './schemas/place.schema.js';
import { CreatePlaceDto } from './dto/create-place.dto.js';
import { UpdatePlaceDto } from './dto/update-place.dto.js';

@Injectable()
export class PlacesService {
  constructor(
    @InjectModel(Place.name)
    private readonly placesModel: Model<Place>,
  ) {}

  async create(dto: CreatePlaceDto) {
    try {
      const place = await this.placesModel.create(dto);
      return place;
    } catch (error: any) {
      if (error?.code === 11000) {
        throw new ConflictException('Place slug already exists');
      }
      throw error;
    }
  }

  async findAll() {
    return this.placesModel
      .find()
      .sort({ sortOrder: 1, createdAt: -1 })
      .exec();
  }

  async findOne(id: string) {
    this.validateId(id);

    const place = await this.placesModel.findById(id).exec();

    if (!place) {
      throw new NotFoundException('Place not found');
    }

    return place;
  }

  async update(id: string, dto: UpdatePlaceDto) {
    this.validateId(id);

    try {
      const place = await this.placesModel.findByIdAndUpdate(
        id,
        { $set: dto },
        { new: true, runValidators: true },
      ).exec();

      if (!place) {
        throw new NotFoundException('Place not found');
      }

      return place;
    } catch (error: any) {
      if (error?.code === 11000) {
        throw new ConflictException('Place slug already exists');
      }
      throw error;
    }
  }

  async remove(id: string) {
    this.validateId(id);

    const place = await this.placesModel.findByIdAndDelete(id).exec();

    if (!place) {
      throw new NotFoundException('Place not found');
    }

    return {
      success: true,
      message: 'Place deleted successfully',
    };
  }

  private validateId(id: string) {
    if (!isValidObjectId(id)) {
      throw new BadRequestException('Invalid place ID');
    }
  }
}