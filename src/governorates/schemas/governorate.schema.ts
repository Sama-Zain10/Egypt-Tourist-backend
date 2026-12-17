import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type GovernorateDocument = HydratedDocument<Governorate>;

@Schema({ timestamps: true, collection: 'governorates' })
export class Governorate {
  @Prop({ required: true, unique: true, trim: true, lowercase: true })
  slug: string;

  @Prop({ required: true, trim: true })
  nameAr: string;

  @Prop({ required: true, trim: true })
  nameEn: string;

  @Prop({ default: 'EG', trim: true, uppercase: true })
  countryCode: string;

  @Prop({ default: 0, min: 0 })
  sortOrder: number;

  @Prop({ default: true })
  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
}

export const GovernorateSchema = SchemaFactory.createForClass(Governorate);