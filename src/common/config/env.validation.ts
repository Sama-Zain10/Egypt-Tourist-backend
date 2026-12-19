import { plainToInstance, Type } from 'class-transformer';
import {
  IsEnum, IsIn, IsInt, IsOptional, IsString, Matches, Max, Min, MinLength, validateSync,
} from 'class-validator';

export enum NodeEnv {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

class EnvironmentVariables {
  @IsEnum(NodeEnv)
  NODE_ENV: NodeEnv = NodeEnv.Development;

  @Type(() => Number) @IsInt() @Min(1) @Max(65535)
  PORT: number = 3000;

  @IsString()
  @Matches(/^mongodb(\+srv)?:\/\/.+/, {
    message: 'MONGODB_URI must start with mongodb:// or mongodb+srv://',
  })
  MONGODB_URI!: string;

  @IsString()
  @MinLength(32, { message: 'JWT_ACCESS_SECRET must be at least 32 characters' })
  JWT_ACCESS_SECRET!: string;

  @Type(() => Number) @IsInt() @Min(60) @Max(86400)
  JWT_ACCESS_TTL_SECONDS: number = 900;

  /** مثال: http://localhost:5173,https://my-app.com */
  @IsOptional() @IsString()
  CORS_ORIGINS?: string;

  @IsOptional() @IsIn(['true', 'false'])
  SWAGGER_ENABLED?: string;
}

/** بيتنده من ConfigModule.forRoot({ validate }) ويوقف التطبيق لو فيه إعداد غلط */
export function validateEnv(config: Record<string, unknown>) {
  const validated = plainToInstance(EnvironmentVariables, config);
  const errors = validateSync(validated);
  if (errors.length > 0) {
    const lines = errors.map(
      (e) => `  - ${e.property}: ${Object.values(e.constraints ?? {}).join('; ')}`,
    );
    throw new Error(`Invalid environment configuration:\n${lines.join('\n')}`);
  }
  return { ...config, ...validated };
}
