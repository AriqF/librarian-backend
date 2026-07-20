import { plainToInstance, Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
  validateSync,
} from 'class-validator';

export enum NodeEnv {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

/**
 * Schema for all environment variables. Defaults keep the app bootable with zero
 * config in development; types are validated strictly so a malformed value fails fast.
 */
export class EnvConfig {
  @IsEnum(NodeEnv)
  NODE_ENV: NodeEnv = NodeEnv.Development;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  PORT = 3000;

  @IsString()
  @IsNotEmpty()
  REDIS_HOST = 'localhost';

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  REDIS_PORT = 6379;

  @IsOptional()
  @IsString()
  REDIS_PASSWORD?: string;

  @IsString()
  @IsNotEmpty()
  POSTGRES_HOST = 'localhost';

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  POSTGRES_PORT = 5432;

  @IsString()
  @IsNotEmpty()
  POSTGRES_DB = 'postgres';

  @IsString()
  @IsNotEmpty()
  POSTGRES_USER = 'postgres';

  @IsOptional()
  @IsString()
  POSTGRES_PASSWORD?: string;

  /** Enable TLS to the database (managed providers usually require it). */
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  POSTGRES_SSL = false;

  /** Comma-separated accepted API keys. Read as an array via AppConfigService. */
  @IsString()
  API_KEYS = '';

  /** Max allowed clock skew (seconds) for the x-timestamp header. */
  @Type(() => Number)
  @IsInt()
  @Min(1)
  API_TIMESTAMP_TOLERANCE_SEC = 300;

  // --- JWT auth ---
  /** Access-token signing secret. MUST be overridden with a strong value in production. */
  @IsString()
  @IsNotEmpty()
  JWT_ACCESS_SECRET = 'dev-access-secret-change-me';

  /** Refresh-token signing secret. MUST be overridden with a strong value in production. */
  @IsString()
  @IsNotEmpty()
  JWT_REFRESH_SECRET = 'dev-refresh-secret-change-me';

  /** Access-token lifetime in seconds. */
  @Type(() => Number)
  @IsInt()
  @Min(60)
  JWT_ACCESS_TTL = 900;

  /** Refresh-token lifetime in seconds. */
  @Type(() => Number)
  @IsInt()
  @Min(300)
  JWT_REFRESH_TTL = 604800;

  // --- Mail / SMTP (optional: unset host falls back to a dev log transport) ---
  @IsOptional()
  @IsString()
  SMTP_HOST?: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  SMTP_PORT = 587;

  @IsOptional()
  @IsString()
  SMTP_USER?: string;

  @IsOptional()
  @IsString()
  SMTP_PASSWORD?: string;

  @IsString()
  @IsNotEmpty()
  SMTP_FROM = 'no-reply@librarian.local';

  /** Email-verification token TTL (seconds). */
  @Type(() => Number)
  @IsInt()
  @Min(60)
  MAIL_VERIFY_TTL = 86400;

  /** Password-reset token TTL (seconds). */
  @Type(() => Number)
  @IsInt()
  @Min(60)
  MAIL_RESET_TTL = 3600;

  // --- Rental domain config ---
  /** Default upper bound (days) a user may choose when checking out a book. */
  @Type(() => Number)
  @IsInt()
  @Min(1)
  DEFAULT_MAX_LOAN_DAYS = 14;

  /** Max concurrent active rentals a single user may hold. */
  @Type(() => Number)
  @IsInt()
  @Min(1)
  MAX_CONCURRENT_RENTALS = 5;

  /** Public web app base URL, used to build verification/reset links in emails. */
  @IsString()
  @IsNotEmpty()
  APP_WEB_URL = 'http://localhost:3001';

  // --- First-admin seed (used by `pnpm seed:admin`) ---
  @IsOptional()
  @IsString()
  ADMIN_SEED_EMAIL?: string;

  @IsOptional()
  @IsString()
  ADMIN_SEED_PASSWORD?: string;
}

/**
 * ConfigModule `validate` hook: coerce + validate process.env against EnvConfig.
 * Throws (aborting boot) with a readable message when anything is invalid.
 */
export function validate(config: Record<string, unknown>): EnvConfig {
  const validated = plainToInstance(EnvConfig, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validated, { skipMissingProperties: false });

  if (errors.length > 0) {
    const details = errors
      .map((error) => Object.values(error.constraints ?? {}).join(', '))
      .join('\n');
    throw new Error(`Environment validation failed:\n${details}`);
  }

  return validated;
}
