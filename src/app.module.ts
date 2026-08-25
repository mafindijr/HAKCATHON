import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ArcjetIntegrationModule } from './lib/arcjet/arcjet.module';

@Module({
  imports: [ArcjetIntegrationModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
