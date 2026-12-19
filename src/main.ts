import { NestFactory } from '@nestjs/core';
import { BadRequestException, ValidationPipe, VersioningType } from '@nestjs/common';
import type { ValidationError } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule, ObserveInstrument } from './app.module.js';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { requestContext } from './common/middleware/request-context.middleware.js';

function flattenErrors(errors: ValidationError[], parent = ''): { field: string; messages: string[] }[] {
  return errors.flatMap((e) => {
    const field = parent ? `${parent}.${e.property}` : e.property;
    const own = e.constraints ? [{ field, messages: Object.values(e.constraints) }] : [];
    return [...own, ...flattenErrors(e.children ?? [], field)];
  });
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  const config = app.get(ConfigService);
  const isProd = config.get('NODE_ENV') === 'production';

  app.use(requestContext);

  app.setGlobalPrefix('api');

  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  app.enableShutdownHooks();

  const origins = config
    .get<string>('CORS_ORIGINS')
    ?.split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  app.enableCors({ origin: origins?.length ? origins : !isProd });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errors) =>
        new BadRequestException({
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
          details: flattenErrors(errors),
        }),
    }),
  );

  const swaggerFlag = config.get<string>('SWAGGER_ENABLED');
  const swaggerOn = swaggerFlag ? swaggerFlag === 'true' : !isProd;
  if (swaggerOn) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Smart Tourism Giza API')
      .setDescription('Backend API for the Egypt Tourist Companion')
      .setVersion('1.0')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('docs', app, document, {
      jsonDocumentUrl: 'docs/json',
      swaggerOptions: { persistAuthorization: true },
    });
  }

  await app.listen(process.env.PORT ?? 3000);
}

bootstrap();
