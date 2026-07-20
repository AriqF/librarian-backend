import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EnvConfig, NodeEnv } from './env.validation';

export interface RedisConfig {
  host: string;
  port: number;
  password?: string;
}

export interface PostgresConfig {
  host: string;
  port: number;
  database: string;
  username: string;
  password?: string;
  ssl: boolean;
}

export interface JwtConfig {
  accessSecret: string;
  refreshSecret: string;
  accessTtl: number;
  refreshTtl: number;
}

export interface SmtpConfig {
  host?: string;
  port: number;
  user?: string;
  password?: string;
  from: string;
}

export interface AdminSeedConfig {
  email?: string;
  password?: string;
}

/**
 * Typed, single source of truth for reading configuration. Feature code injects this
 * instead of touching `process.env` or `ConfigService` directly (parsing lives here once).
 */
@Injectable()
export class AppConfigService {
  constructor(private readonly config: ConfigService<EnvConfig, true>) {}

  get nodeEnv(): NodeEnv {
    return this.config.get('NODE_ENV', { infer: true });
  }

  get isProduction(): boolean {
    return this.nodeEnv === NodeEnv.Production;
  }

  get port(): number {
    return this.config.get('PORT', { infer: true });
  }

  get redis(): RedisConfig {
    return {
      host: this.config.get('REDIS_HOST', { infer: true }),
      port: this.config.get('REDIS_PORT', { infer: true }),
      password: this.config.get('REDIS_PASSWORD', { infer: true }),
    };
  }

  get postgres(): PostgresConfig {
    return {
      host: this.config.get('POSTGRES_HOST', { infer: true }),
      port: this.config.get('POSTGRES_PORT', { infer: true }),
      database: this.config.get('POSTGRES_DB', { infer: true }),
      username: this.config.get('POSTGRES_USER', { infer: true }),
      password: this.config.get('POSTGRES_PASSWORD', { infer: true }),
      ssl: this.config.get('POSTGRES_SSL', { infer: true }),
    };
  }

  get apiKeys(): string[] {
    return this.config
      .get('API_KEYS', { infer: true })
      .split(',')
      .map((key) => key.trim())
      .filter((key) => key.length > 0);
  }

  get apiTimestampToleranceSec(): number {
    return this.config.get('API_TIMESTAMP_TOLERANCE_SEC', { infer: true });
  }

  get jwt(): JwtConfig {
    return {
      accessSecret: this.config.get('JWT_ACCESS_SECRET', { infer: true }),
      refreshSecret: this.config.get('JWT_REFRESH_SECRET', { infer: true }),
      accessTtl: this.config.get('JWT_ACCESS_TTL', { infer: true }),
      refreshTtl: this.config.get('JWT_REFRESH_TTL', { infer: true }),
    };
  }

  get smtp(): SmtpConfig {
    return {
      host: this.config.get('SMTP_HOST', { infer: true }),
      port: this.config.get('SMTP_PORT', { infer: true }),
      user: this.config.get('SMTP_USER', { infer: true }),
      password: this.config.get('SMTP_PASSWORD', { infer: true }),
      from: this.config.get('SMTP_FROM', { infer: true }),
    };
  }

  get mailVerifyTtl(): number {
    return this.config.get('MAIL_VERIFY_TTL', { infer: true });
  }

  get mailResetTtl(): number {
    return this.config.get('MAIL_RESET_TTL', { infer: true });
  }

  get defaultMaxLoanDays(): number {
    return this.config.get('DEFAULT_MAX_LOAN_DAYS', { infer: true });
  }

  get maxConcurrentRentals(): number {
    return this.config.get('MAX_CONCURRENT_RENTALS', { infer: true });
  }

  get appWebUrl(): string {
    return this.config.get('APP_WEB_URL', { infer: true });
  }

  get adminSeed(): AdminSeedConfig {
    return {
      email: this.config.get('ADMIN_SEED_EMAIL', { infer: true }),
      password: this.config.get('ADMIN_SEED_PASSWORD', { infer: true }),
    };
  }
}
