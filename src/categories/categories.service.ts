import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Category } from './schemas/category.schema.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(Category.name)
    private readonly categoryModel: Model<Category>,
  ) {}

  async create(dto: CreateCategoryDto) {
    try {
      return await this.categoryModel.create(dto);
    } catch (error: any) {
      if (error?.code === 11000) throw new ConflictException('Category slug already exists');
      throw error;
    }
  }

  findAll() {
    return this.categoryModel.find().sort({ sortOrder: 1, createdAt: -1 }).exec();
  }

  async findOne(id: string) {
    const category = await this.categoryModel.findById(id).exec();
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async update(id: string, dto: UpdateCategoryDto) {
    try {
      const category = await this.categoryModel
        .findByIdAndUpdate(id, { $set: dto }, { new: true, runValidators: true })
        .exec();
      if (!category) throw new NotFoundException('Category not found');
      return category;
    } catch (error: any) {
      if (error?.code === 11000) throw new ConflictException('Category slug already exists');
      throw error;
    }
  }

  async remove(id: string) {
    const category = await this.categoryModel.findByIdAndDelete(id).exec();
    if (!category) throw new NotFoundException('Category not found');
    return { success: true, message: 'Category deleted successfully' };
  }
}