import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { OrderService } from '../order/order.service';
import { Logger } from '@nestjs/common';

@Processor('order')
export class OrderProcessor extends WorkerHost {
  private readonly logger = new Logger(OrderProcessor.name);

  constructor(private orderService: OrderService) {
    super();
  }

  async process(job: Job<any, any, string>): Promise<any> {
    const { orderId } = job.data;

    switch (job.name) {
      case 'cancel-timeout':
        this.logger.log(`⏰ 开始处理订单超时逻辑: ${orderId}`);
        const order = await this.orderService.findOne(orderId);
        
        if (order && order.status === 'pending') {
          await this.orderService.cancel(orderId, '支付超时自动取消');
          this.logger.log(`✅ 订单 ${orderId} 已因超时被自动取消`);
        }
        break;
      
      default:
        this.logger.warn(`未知任务类型: ${job.name}`);
    }
  }
}
