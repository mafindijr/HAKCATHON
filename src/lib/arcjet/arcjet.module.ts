import {
  ArcjetGuard,
  ArcjetModule as ArcjetSdkModule,
  detectBot,
  shield,
  tokenBucket,
} from '@arcjet/nest';
import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';

type ArcjetMode = 'DRY_RUN' | 'LIVE';

function validateEnvironment(config: Record<string, unknown>) {
  const key = config.ARCJET_KEY;
  const mode = config.ARCJET_MODE;

  if (typeof key !== 'string' || key.trim() === '' || key === 'ARCJET_KEY') {
    throw new Error(
      'ARCJET_KEY must be set to a valid Arcjet site key before starting the application.',
    );
  }

  if (mode !== undefined && mode !== 'DRY_RUN' && mode !== 'LIVE') {
    throw new Error('ARCJET_MODE must be either DRY_RUN or LIVE.');
  }

  return config;
}

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      cache: true,
      isGlobal: true,
      validate: validateEnvironment,
    }),
    ArcjetSdkModule.forRootAsync({
      isGlobal: true,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const mode = configService.get<ArcjetMode>('ARCJET_MODE', 'DRY_RUN');

        return {
          key: configService.getOrThrow<string>('ARCJET_KEY'),
          rules: [
            shield({ mode }),
            detectBot({
              mode,
              allow: ['CATEGORY:SEARCH_ENGINE'],
            }),
            tokenBucket({
              mode,
              refillRate: 5,
              interval: 10,
              capacity: 10,
            }),
          ],
        };
      },
    }),
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ArcjetGuard,
    },
  ],
})
export class ArcjetIntegrationModule {}
