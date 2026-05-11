import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { OrderProcessor } from './order.processor';
import { OrderModule } from '../order/order.module';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'order',
    }),
    OrderModule, // 导入 OrderModule 以使用 OrderService
  ],
  providers: [OrderProcessor],
  exports: [BullModule],
})
export class OrderQueueModule {}
