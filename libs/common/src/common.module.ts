import { Module } from '@nestjs/common';
import { CommonService } from './common.service.js';
import { DatabaseModule } from './database/database.module.js';
import { ConfigModule } from './config/config.module.js';

@Module({
  providers: [CommonService],
  exports: [CommonService],
  imports: [DatabaseModule, ConfigModule],
})
export class CommonModule {}
