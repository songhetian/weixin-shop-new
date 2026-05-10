import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class LogisticsService {
  constructor(private prisma: PrismaService) {}

  /**
   * 查询物流轨迹
   */
  async getTracking(orderId: string) {
    const shipment = await this.prisma.shipment.findUnique({
      where: { orderId },
      include: { expressCompany: true },
    });

    if (!shipment) return null;

    // 模拟从第三方 API 获取轨迹
    // 实际应根据 expressCompany.code 调用相应的物流接口
    const mockTrackingInfo = [
      { time: new Date(), content: '您的订单已由快递员揽收' },
      { time: new Date(Date.now() - 3600000), content: '您的订单已到达上海集散中心' },
      { time: new Date(Date.now() - 7200000), content: '商家已发货' },
    ];

    return {
      companyName: shipment.expressCompany.name,
      trackingNo: shipment.trackingNo,
      status: shipment.status,
      list: mockTrackingInfo,
    };
  }
}
