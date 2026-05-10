import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class AfterSalesService {
  constructor(private prisma: PrismaService) {}

  /**
   * 创建售后申请
   */
  async create(customerId: string, data: any) {
    const order = await this.prisma.order.findUnique({
      where: { id: data.order.connect.id },
    });

    if (!order || order.customerId !== customerId) {
      throw new NotFoundException('订单不存在或无权操作');
    }

    if (!['paid', 'shipped', 'completed'].includes(order.status)) {
      throw new BadRequestException('当前订单状态不支持售后申请');
    }

    return this.prisma.afterSale.create({
      data: {
        ...data,
        afterSaleNo: `AS${Date.now()}`,
        status: 'pending',
      },
    });
  }

  /**
   * 审核售后申请
   */
  async audit(id: string, status: 'approved' | 'rejected', reason?: string) {
    const afterSale = await this.prisma.afterSale.findUnique({ where: { id } });
    if (!afterSale) throw new NotFoundException('售后申请不存在');

    return this.prisma.$transaction(async (tx) => {
      await tx.afterSale.update({
        where: { id },
        data: {
          status,
          rejectReason: status === 'rejected' ? reason : null,
        },
      });

      // 如果通过且是退货退款，状态变更为 returning (退货中)
      if (status === 'approved' && afterSale.type === 'return_refund') {
        await tx.afterSale.update({ where: { id }, data: { status: 'returning' } });
      }
    });
  }

  /**
   * 更新退货物流信息
   */
  async updateReturnLogistics(id: string, trackingNo: string) {
    return this.prisma.afterSale.update({
      where: { id },
      data: { returnTrackingNo: trackingNo },
    });
  }

  async findAll(params: { customerId?: string; status?: string }) {
    return this.prisma.afterSale.findMany({
      where: params,
      orderBy: { createdAt: 'desc' },
    });
  }
}
