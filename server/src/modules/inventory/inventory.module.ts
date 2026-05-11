import { Module } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { StockAlertService } from './stock-alert.service';
import { InventoryController } from './inventory.controller';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { EventsModule } from '../events/events.module';

@Module({
  imports: [PrismaModule, EventsModule],
  controllers: [InventoryController],
  providers: [InventoryService, StockAlertService],
  exports: [InventoryService, StockAlertService],
})
export class InventoryModule {}
