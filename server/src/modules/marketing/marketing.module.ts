import { Module } from '@nestjs/common';
import { MarketingService } from './marketing.service';
import { HomeConfigService } from './home-config.service';
import { MarketingAdminController } from './marketing-admin.controller';
import { HomeConfigAdminController, HomeConfigStoreController } from './home-config.controller';
import { PrismaModule } from '../../common/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [
    MarketingAdminController,
    HomeConfigAdminController,
    HomeConfigStoreController,
  ],
  providers: [MarketingService, HomeConfigService],
  exports: [MarketingService, HomeConfigService],
})
export class MarketingModule {}
