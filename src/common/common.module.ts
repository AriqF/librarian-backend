import { Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { AllExceptionsFilter } from './filters/all-exceptions.filter';
import { TransformInterceptor } from './interceptors/transform.interceptor';

/**
 * Registers the global response envelope interceptor and error mapping filter. Both run
 * after the requestId middleware (registered via app.use), so error envelopes always carry
 * a requestId.
 *
 * NOTE: the boilerplate's global ApiKeyGuard is intentionally NOT registered here for the
 * library app — auth is per-controller JWT (UserJwtGuard / AdminJwtGuard). The guard class
 * is kept under `guards/` as a boilerplate asset for machine-to-machine use cases.
 */
@Module({
  providers: [
    { provide: APP_INTERCEPTOR, useClass: TransformInterceptor },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
  ],
})
export class CommonModule {}
