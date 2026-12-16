import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';


@Schema({ timestamps: true, collection: 'places' })
export class Place {
  @Prop({ required: true, unique: true, trim: true, lowercase: true })
  slug: string;

  @Prop({ required: true, trim: true })
  nameAr: string;

  @Prop({ required: true, trim: true })
  nameEn: string;

  @Prop({ required: true, min: -90, max: 90 })
  latitude: number;

  @Prop({ required: true, min: -180, max: 180 })
  longitude: number;

  @Prop({ default: 0, min: 0 })
  sortOrder: number;

  @Prop({ default: true })
  isActive: boolean;
}

export type PlaceDocument = HydratedDocument<Place>;

export const PlaceSchema = SchemaFactory.createForClass(Place);