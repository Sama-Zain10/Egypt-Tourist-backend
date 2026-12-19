import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { PlacesService } from '../places/places.service.js';
import { Review, ReviewStatus } from './schemas/review.schema.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { UpdateReviewDto } from './dto/update-review.dto.js';
import { ListReviewsQueryDto } from './dto/list-reviews-query.dto.js';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectModel(Review.name) private readonly reviewModel: Model<Review>,
    private readonly placesService: PlacesService,
  ) {}

  async create(placeId: string, userId: string, dto: CreateReviewDto) {
    await this.placesService.findOne(placeId); // 404 لو المكان مش موجود

    try {
      return await this.reviewModel.create({
        placeId: new Types.ObjectId(placeId),
        userId: new Types.ObjectId(userId),
        rating: dto.rating,
        comment: dto.comment,
      });
    } catch (error: any) {
      if (error?.code === 11000) {
        throw new ConflictException('You have already reviewed this place');
      }
      throw error;
    }
  }

  async findByPlace(placeId: string, query: ListReviewsQueryDto) {
    await this.placesService.findOne(placeId);

    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const filter = { placeId: new Types.ObjectId(placeId), status: ReviewStatus.VISIBLE };

    const [items, total, stats] = await Promise.all([
      this.reviewModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('userId', 'name')
        .exec(),
      this.reviewModel.countDocuments(filter),
      this.reviewModel.aggregate([
        { $match: filter },
        { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } },
      ]),
    ]);

    return {
      items,
      page,
      limit,
      total,
      summary: {
        average: stats[0] ? Math.round(stats[0].average * 10) / 10 : null,
        count: stats[0]?.count ?? 0,
      },
    };
  }

  async update(id: string, userId: string, dto: UpdateReviewDto) {
    const review = await this.getOwnedReview(id, userId);
    if (dto.rating !== undefined) review.rating = dto.rating;
    if (dto.comment !== undefined) review.comment = dto.comment;
    return review.save();
  }

  async remove(id: string, userId: string) {
    const review = await this.getOwnedReview(id, userId);
    await review.deleteOne();
    return { success: true, message: 'Review deleted successfully' };
  }

  private async getOwnedReview(id: string, userId: string) {
    const review = await this.reviewModel.findById(id).exec();
    if (!review) throw new NotFoundException('Review not found');
    if (review.userId.toString() !== userId) {
      throw new ForbiddenException('You can only modify your own review');
    }
    return review;
  }
}