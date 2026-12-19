
import { Module } from '@nestjs/common';
import { validateEnv } from './common/config/env.validation.js';
import { ConfigModule } from '@nestjs/config';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import { PlacesModule } from './places/places.module.js';
import { GovernoratesModule } from './governorates/governorates.module.js';
import { CategoriesModule } from './categories/categories.module.js';
import { ReviewsModule } from './reviews/reviews.module.js';
import { BookingsModule } from './bookings/bookings.module.js';
import { AttractionModule } from './attraction/attraction.module.js';
import { ServicesModule } from './services/services.module.js';
import { MapsModule } from './maps/maps.module.js';
import { RoutesModule } from './routes/routes.module.js';
import { ItinerariesModule } from './itineraries/itineraries.module.js';
import { TransportModule } from './transport/transport.module.js';
import { AdminModule } from './admin/admin.module.js';
import { VerificationModule } from './verification/verification.module.js';
import { AuditLogsModule } from './audit-logs/audit-logs.module.js';
import { CommonModule } from './common/common.module.js';
import { DatabaseModule } from './database/database.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ObserveModule.forRoot({
  serviceId: 'tourism-backend',
  enabled: false, // ÙØ¹Ù‘Ù„ÙŠÙ‡ Ø¨Ø¹Ø¯ÙŠÙ† Ù„Ù…Ø§ ØªØ¬ÙŠØ¨ÙŠ Ù…ÙØ§ØªÙŠØ­ Ø­Ù‚ÙŠÙ‚ÙŠØ© (npx @nestjs/observe link)
}),

    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
      envFilePath: 'config/dev.env',
    }),


    UsersModule,
    AuthModule,
    DatabaseModule,
    PlacesModule,
    GovernoratesModule,
    CategoriesModule,
    ReviewsModule,
    BookingsModule,
    AttractionModule,
    ServicesModule,
    MapsModule,
    RoutesModule,
    ItinerariesModule,
    TransportModule,
    AdminModule,
    VerificationModule,
    AuditLogsModule,
    CommonModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

