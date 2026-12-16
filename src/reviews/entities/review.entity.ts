import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

@Schema({
  timestamps: true,
  collection: 'reviews',
})
export class Review {
  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: true,
  })
  userId: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'Attraction',
    required: true,
  })
  attractionId: Types.ObjectId;

  @Prop({
    required: true,
    min: 1,
    max: 5,
    validate: {
      validator: Number.isInteger,
      message: 'Rating must be an integer between 1 and 5',
    },
  })
  rating: number;

  @Prop({
    type: String,
    default: null,
    trim: true,
    maxlength: 2000,
  })
  comment: string | null;

  @Prop({ default: true })
  isVisible: boolean;
}

export type ReviewDocument = HydratedDocument<Review>;

export const ReviewSchema = SchemaFactory.createForClass(Review);

// Prevent a user from reviewing the same attraction more than once.
ReviewSchema.index(
  { userId: 1, attractionId: 1 },
  { unique: true },
);