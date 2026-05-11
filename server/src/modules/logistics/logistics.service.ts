import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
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

  /**
   * 物流拦截
   * 在物流状态为 'pending' 或 'in_transit' 时尝试拦截
   */
  async intercept(shipmentId: string, reason: string) {
    const shipment = await this.prisma.shipment.findUnique({
      where: { id: shipmentId },
      include: { order: true },
    });

    if (!shipment) {
      throw new NotFoundException('物流信息不存在');
    }

    if (shipment.status === 'delivered') {
      throw new BadRequestException('商品已送达，无法拦截');
    }

    return this.prisma.$transaction(async (tx) => {
      // 1. 更新物流状态为已拦截 (模拟)
      const updatedShipment = await tx.shipment.update({
        where: { id: shipmentId },
        data: {
          status: 'intercepted',
          trackingInfo: {
            push: {
              time: new Date(),
              content: `物流拦截成功：${reason}`,
            },
          } as any,
        },
      });

      // 2. 将关联订单状态重置或标记
      await tx.order.update({
        where: { id: shipment.orderId },
        data: {
          status: 'paid', // 拦截后恢复到已支付待发货状态，或自定义拦截状态
          remark: `${shipment.order.remark || ''} [物流已拦截: ${reason}]`,
        },
      });

      return updatedShipment;
    });
  }
}
