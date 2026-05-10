import { Module } from '@nestjs/common';
import { AddressService } from './address.service';
import { LogisticsService } from './logistics.service';
import { ExpressCompanyService, ShippingTemplateService } from './express.service';
import { LogisticsStoreController, LogisticsAdminController } from './logistics.controller';
import { PrismaModule } from '../../common/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [LogisticsStoreController, LogisticsAdminController],
  providers: [
    AddressService,
    LogisticsService,
    ExpressCompanyService,
    ShippingTemplateService,
  ],
  exports: [
    AddressService,
    LogisticsService,
    ExpressCompanyService,
    ShippingTemplateService,
  ],
})
export class LogisticsModule {}
