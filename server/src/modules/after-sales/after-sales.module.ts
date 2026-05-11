import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AfterSalesService } from './after-sales.service';
import { AfterSalesStoreController, AfterSalesAdminController } from './after-sales.controller';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { PaymentModule } from '../payment/payment.module';

@Module({
  imports: [PrismaModule, PaymentModule, ConfigModule],
  controllers: [AfterSalesStoreController, AfterSalesAdminController],
  providers: [AfterSalesService],
  exports: [AfterSalesService],
})
export class AfterSalesModule {}
