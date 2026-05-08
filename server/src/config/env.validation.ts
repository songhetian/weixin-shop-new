import { plainToInstance } from 'class-transformer';
import { IsString, IsNumber, IsEnum, IsOptional, validateSync, IsBoolean } from 'class-validator';

enum Environment {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

export class EnvironmentVariables {
  // 数据库配置
  @IsString()
  DATABASE_URL: string;

  // Redis 配置
  @IsString()
  REDIS_HOST: string;

  @IsNumber()
  REDIS_PORT: number;

  @IsOptional()
  @IsString()
  REDIS_PASSWORD?: string;

  @IsNumber()
  REDIS_DB: number;

  // JWT 配置
  @IsString()
  JWT_SECRET: string;

  @IsString()
  JWT_EXPIRES_IN: string;

  @IsString()
  JWT_REFRESH_EXPIRES_IN: string;

  // 应用配置
  @IsEnum(Environment)
  NODE_ENV: Environment;

  @IsNumber()
  PORT: number;

  @IsString()
  API_PREFIX: string;

  // 限流配置
  @IsNumber()
  THROTTLE_TTL: number;

  @IsNumber()
  THROTTLE_LIMIT: number;

  // CORS 配置
  @IsString()
  CORS_ORIGIN: string;

  @IsString()
  @IsOptional()
  CORS_CREDENTIALS?: string;

  // 安全配置
  @IsNumber()
  BCRYPT_ROUNDS: number;

  // 缓存配置
  @IsNumber()
  CACHE_TTL: number;

  @IsNumber()
  CACHE_MAX_ITEMS: number;

  // 监控配置
  @IsBoolean()
  @IsOptional()
  HEALTH_CHECK_ENABLED?: boolean;

  @IsBoolean()
  @IsOptional()
  METRICS_ENABLED?: boolean;
}

export function validate(config: Record<string, unknown>) {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new Error(errors.toString());
  }

  return validatedConfig;
}
