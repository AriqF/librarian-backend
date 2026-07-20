import { ConfigService } from '@nestjs/config';
import { AppConfigService } from './app-config.service';
import { EnvConfig, NodeEnv, validate } from './env.validation';

/** Build an AppConfigService backed by a validated EnvConfig (mirrors runtime wiring). */
function buildService(raw: Record<string, unknown>): AppConfigService {
  const env = validate(raw);
  const config = {
    get: <K extends keyof EnvConfig>(key: K): EnvConfig[K] => env[key],
  } as unknown as ConfigService<EnvConfig, true>;
  return new AppConfigService(config);
}

describe('AppConfigService', () => {
  it('exposes typed primitives from the loaded env', () => {
    const service = buildService({ PORT: '4000', NODE_ENV: 'production' });

    expect(service.port).toBe(4000);
    expect(service.nodeEnv).toBe(NodeEnv.Production);
    expect(service.isProduction).toBe(true);
    expect(service.apiTimestampToleranceSec).toBe(300);
  });

  it('reports isProduction=false outside production', () => {
    expect(buildService({}).isProduction).toBe(false);
  });

  it('builds the redis config object', () => {
    const service = buildService({
      REDIS_HOST: 'redis.internal',
      REDIS_PORT: '6380',
      REDIS_PASSWORD: 'secret',
    });

    expect(service.redis).toEqual({
      host: 'redis.internal',
      port: 6380,
      password: 'secret',
    });
  });

  it('builds the postgres config object with defaults', () => {
    expect(buildService({}).postgres).toEqual({
      host: 'localhost',
      port: 5432,
      database: 'postgres',
      username: 'postgres',
      password: undefined,
      ssl: false,
    });
  });

  it('coerces POSTGRES_PORT and POSTGRES_SSL from strings', () => {
    const service = buildService({
      POSTGRES_HOST: 'db.internal',
      POSTGRES_PORT: '5433',
      POSTGRES_DB: 'app',
      POSTGRES_USER: 'app_user',
      POSTGRES_PASSWORD: 'secret',
      POSTGRES_SSL: 'true',
    });

    expect(service.postgres).toEqual({
      host: 'db.internal',
      port: 5433,
      database: 'app',
      username: 'app_user',
      password: 'secret',
      ssl: true,
    });
  });

  it('parses API_KEYS into a trimmed, non-empty array', () => {
    expect(buildService({ API_KEYS: 'a, b ,c' }).apiKeys).toEqual([
      'a',
      'b',
      'c',
    ]);
  });

  it('returns an empty array when no API keys are configured', () => {
    expect(buildService({}).apiKeys).toEqual([]);
  });

  it('builds the jwt config with defaults', () => {
    expect(buildService({}).jwt).toEqual({
      accessSecret: 'dev-access-secret-change-me',
      refreshSecret: 'dev-refresh-secret-change-me',
      accessTtl: 900,
      refreshTtl: 604800,
    });
  });

  it('coerces jwt ttls from strings', () => {
    const service = buildService({
      JWT_ACCESS_SECRET: 'a',
      JWT_REFRESH_SECRET: 'r',
      JWT_ACCESS_TTL: '600',
      JWT_REFRESH_TTL: '86400',
    });
    expect(service.jwt).toEqual({
      accessSecret: 'a',
      refreshSecret: 'r',
      accessTtl: 600,
      refreshTtl: 86400,
    });
  });

  it('builds the smtp config, leaving host undefined by default', () => {
    expect(buildService({}).smtp).toEqual({
      host: undefined,
      port: 587,
      user: undefined,
      password: undefined,
      from: 'no-reply@librarian.local',
    });
  });

  it('exposes rental domain config with defaults', () => {
    const service = buildService({});
    expect(service.defaultMaxLoanDays).toBe(14);
    expect(service.maxConcurrentRentals).toBe(5);
    expect(service.appWebUrl).toBe('http://localhost:3001');
  });

  it('coerces rental domain config from strings', () => {
    const service = buildService({
      DEFAULT_MAX_LOAN_DAYS: '21',
      MAX_CONCURRENT_RENTALS: '3',
    });
    expect(service.defaultMaxLoanDays).toBe(21);
    expect(service.maxConcurrentRentals).toBe(3);
  });
});
