import { Module } from '@nestjs/common';
import { AfterSalesService } from './after-sales.service';
import { AfterSalesStoreController, AfterSalesAdminController } from './after-sales.controller';
import { PrismaModule } from '../../common/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [AfterSalesStoreController, AfterSalesAdminController],
  providers: [AfterSalesService],
  exports: [AfterSalesService],
})
export class AfterSalesModule {}
