import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../common/prisma/prisma.service';
import { Prisma } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { PaymentService } from '../payment/payment.service';

export type ReturnLine = { orderItemId: string; quantity: number };

@Injectable()
export class AfterSalesService {
  constructor(
    private prisma: PrismaService,
    private paymentService: PaymentService,
    private config: ConfigService,
  ) {}

  /**
   * 平台规则（创建 + 审核通过时均校验）：
   * - 未确认收货（paid / shipped）：可仅退款、退货退款；金额可部分（refundAmount）
   * - 已完成（completed）：不可「全额仅退款」；允许部分仅退款、退货退款；换货/补偿走线下
   * - 超售后期：平台不受理（见 AFTER_SALES_PLATFORM_WINDOW_DAYS，锚点 paidAt/shippedAt/completedAt）
   *
   * 退货退款：pending → returning → confirm-return → completed
   * 仅退款：pending → 审核通过即退款 → completed
   */
  async findAll(query: { customerId?: string }) {
    return this.prisma.afterSale.findMany({
      where: {
        ...(query.customerId ? { order: { customerId: query.customerId } } : {}),
      },
      orderBy: { createdAt: 'desc' },
      include: { order: true },
    });
  }

  async create(customerId: string, data: any) {
    const orderId = data.order.connect.id as string;
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order || order.customerId !== customerId) {
      throw new NotFoundException('订单不存在或无权操作');
    }

    const finalAmount = new Decimal(order.finalAmount);
    const requested = new Decimal(data.refundAmount);

    this.assertWithinPlatformAfterSaleWindow(order);
    this.assertAfterSaleTypeForOrder(order, data.type, requested);

    if (requested.gt(finalAmount)) {
      throw new BadRequestException('退款申请金额不能超过订单实付金额');
    }

    const existing = await this.prisma.afterSale.aggregate({
      where: {
        orderId: order.id,
        status: { in: ['pending', 'approved', 'returning', 'completed'] },
      },
      _sum: { refundAmount: true },
    });
    const alreadyRequested = new Decimal(existing._sum.refundAmount ?? 0);
    if (alreadyRequested.add(requested).gt(finalAmount)) {
      throw new BadRequestException(
        '该订单已申请的退款总额将超过实付金额，请调整本次退款金额或等待其他售后处理完成',
      );
    }

    if (data.type === 'return_refund') {
      const normalized = await this.normalizeReturnLines(order, data.returnLines);
      data.returnLines = normalized as unknown as Prisma.InputJsonValue;
    } else {
      delete data.returnLines;
    }

    return this.prisma.afterSale.create({
      data: {
        ...data,
        afterSaleNo: `AS${Date.now()}`,
        status: 'pending',
      },
    });
  }

  private async normalizeReturnLines(
    order: Prisma.OrderGetPayload<{ include: { items: true } }>,
    raw: unknown,
  ): Promise<ReturnLine[]> {
    if (!raw || (Array.isArray(raw) && (raw as unknown[]).length === 0)) {
      return order.items
        .filter(i => i.quantity - (i.returnedQuantity ?? 0) > 0)
        .map(i => ({
          orderItemId: i.id,
          quantity: i.quantity - (i.returnedQuantity ?? 0),
        }));
    }

    const arr = raw as ReturnLine[];
    const ids = new Set(arr.map(l => l.orderItemId));
    if (ids.size !== arr.length) {
      throw new BadRequestException('returnLines 中 orderItemId 不能重复');
    }
    for (const line of arr) {
      const item = order.items.find(x => x.id === line.orderItemId);
      if (!item) {
        throw new BadRequestException(`订单中不存在行项: ${line.orderItemId}`);
      }
      if (!Number.isInteger(line.quantity) || line.quantity < 1) {
        throw new BadRequestException('退货数量必须为正整数');
      }
      const max = item.quantity - (item.returnedQuantity ?? 0);
      if (line.quantity > max) {
        throw new BadRequestException(
          `商品「${item.name}」最多可退 ${max} 件，当前申请 ${line.quantity} 件`,
        );
      }
    }
    return arr;
  }

  /** 自锚点日起算窗口天数，超时则平台不受理 */
  private getPlatformAfterSaleDeadline(order: {
    status: string;
    createdAt: Date;
    paidAt: Date | null;
    shippedAt: Date | null;
    completedAt: Date | null;
  }): Date {
    const days = parseInt(this.config.get<string>('AFTER_SALES_PLATFORM_WINDOW_DAYS') ?? '15', 10);
    let base = order.createdAt;
    if (order.status === 'completed' && order.completedAt) {
      base = order.completedAt;
    } else if (order.status === 'shipped' && order.shippedAt) {
      base = order.shippedAt;
    } else if (order.status === 'paid' && order.paidAt) {
      base = order.paidAt;
    }
    const d = new Date(base);
    d.setDate(d.getDate() + days);
    return d;
  }

  private assertWithinPlatformAfterSaleWindow(order: {
    status: string;
    createdAt: Date;
    paidAt: Date | null;
    shippedAt: Date | null;
    completedAt: Date | null;
  }): void {
    const deadline = this.getPlatformAfterSaleDeadline(order);
    if (new Date() > deadline) {
      const dayStr = deadline.toISOString().slice(0, 10);
      throw new BadRequestException(
        `已超过平台受理售后期（请于 ${dayStr} 前发起）。请与商家自行协商处理，平台不再受理该单售后申请。`,
      );
    }
  }

  /**
   * paid/shipped：仅退款、退货退款均可（含部分退款金额）。
   * completed：禁止「全额仅退款」；允许部分仅退款、退货退款。
   */
  private assertAfterSaleTypeForOrder(
    order: { status: string; finalAmount: Decimal },
    afterSaleType: string,
    refundAmount: Decimal,
  ): void {
    const final = new Decimal(order.finalAmount);
    if (order.status === 'completed' && afterSaleType === 'refund_only') {
      if (!refundAmount.lt(final)) {
        throw new BadRequestException(
          '已完成订单不支持「全额仅退款」。可申请小于实付金额的「部分退款」、申请「退货退款」，或与商家协商换货、补偿等线下方案。',
        );
      }
    }
  }

  async audit(id: string, status: 'approved' | 'rejected', reason?: string) {
    const afterSale = await this.prisma.afterSale.findUnique({
      where: { id },
      include: { order: true },
    });
    if (!afterSale) throw new NotFoundException('售后申请不存在');

    if (status === 'approved') {
      const order = await this.prisma.order.findUnique({
        where: { id: afterSale.orderId },
      });
      if (!order) throw new NotFoundException('关联订单不存在');
      this.assertWithinPlatformAfterSaleWindow(order);
      this.assertAfterSaleTypeForOrder(order, afterSale.type, new Decimal(afterSale.refundAmount));
    }

    if (status === 'rejected') {
      return this.prisma.afterSale.update({
        where: { id },
        data: {
          status: 'rejected',
          rejectReason: reason || null,
        },
      });
    }

    await this.prisma.$transaction(async tx => {
      await tx.afterSale.update({
        where: { id },
        data: {
          status: 'approved',
          rejectReason: null,
        },
      });

      if (afterSale.type === 'return_refund') {
        await tx.afterSale.update({
          where: { id },
          data: { status: 'returning' },
        });
      }
    });

    if (afterSale.type === 'refund_only') {
      await this.paymentService.refund({
        orderId: afterSale.orderId,
        amount: Number(afterSale.refundAmount),
        reason: `售后单 ${afterSale.afterSaleNo}：${afterSale.reason}`,
        afterSaleId: afterSale.id,
      });

      return this.prisma.afterSale.update({
        where: { id },
        data: {
          status: 'completed',
          refundedAt: new Date(),
        },
      });
    }

    return this.prisma.afterSale.findUnique({ where: { id } });
  }

  /**
   * 用户提交退货物流（仅本人、且退货退款单处于 returning）
   */
  async updateReturnLogistics(
    afterSaleId: string,
    customerId: string,
    trackingNo: string,
    returnExpressId?: string,
  ) {
    const afterSale = await this.prisma.afterSale.findUnique({
      where: { id: afterSaleId },
      include: { order: true },
    });
    if (!afterSale) throw new NotFoundException('售后申请不存在');
    if (afterSale.order.customerId !== customerId) {
      throw new ForbiddenException('无权操作该售后单');
    }
    if (afterSale.type !== 'return_refund' || afterSale.status !== 'returning') {
      throw new BadRequestException('当前状态不可填写退货物流');
    }

    return this.prisma.afterSale.update({
      where: { id: afterSaleId },
      data: {
        returnTrackingNo: trackingNo,
        returnExpressId: returnExpressId ?? null,
      },
    });
  }

  /**
   * 管理端：确认收到退货 → 还库存 + 按售后金额退款（同事务）
   */
  async confirmReturnReceived(afterSaleId: string) {
    const afterSale = await this.prisma.afterSale.findUnique({
      where: { id: afterSaleId },
      include: {
        order: { include: { items: true } },
      },
    });

    if (!afterSale) throw new NotFoundException('售后申请不存在');
    if (afterSale.type !== 'return_refund') {
      throw new BadRequestException('仅退货退款类型可走确认收货退款');
    }
    if (afterSale.status !== 'returning') {
      throw new BadRequestException('仅「退货中」状态可确认收货并完成退款');
    }
    if (!afterSale.returnTrackingNo?.trim()) {
      throw new BadRequestException('用户尚未填写退货物流单号，无法确认收货');
    }

    const lines = (afterSale.returnLines as unknown as ReturnLine[]) || [];
    if (!Array.isArray(lines) || lines.length === 0) {
      throw new BadRequestException('售后单缺少退货行数据，请重新创建售后或联系技术处理');
    }

    return this.prisma.$transaction(async tx => {
      await this.restoreStockForReturnLines(tx, afterSale.order, lines, afterSale.id);

      await this.paymentService.refundInTransaction(tx, {
        orderId: afterSale.orderId,
        amount: Number(afterSale.refundAmount),
        reason: `退货完成 售后单 ${afterSale.afterSaleNo}`,
        afterSaleId: afterSale.id,
      });

      return tx.afterSale.update({
        where: { id: afterSaleId },
        data: {
          status: 'completed',
          refundedAt: new Date(),
        },
      });
    });
  }

  private async restoreStockForReturnLines(
    tx: Prisma.TransactionClient,
    order: Prisma.OrderGetPayload<{ include: { items: true } }>,
    lines: ReturnLine[],
    afterSaleId: string,
  ) {
    for (const line of lines) {
      const item = order.items.find(i => i.id === line.orderItemId);
      if (!item) {
        throw new BadRequestException(`无效订单行: ${line.orderItemId}`);
      }
      const max = item.quantity - (item.returnedQuantity ?? 0);
      if (line.quantity > max || line.quantity < 1) {
        throw new BadRequestException(`退货数量非法: ${item.name}`);
      }

      let stockBefore = 0;
      let stockAfter = 0;

      if (item.skuId) {
        const sku = await tx.productSku.findUnique({ where: { id: item.skuId } });
        stockBefore = sku?.stock ?? 0;
        const updatedSku = await tx.productSku.update({
          where: { id: item.skuId },
          data: { stock: { increment: line.quantity } },
        });
        stockAfter = updatedSku.stock;
      }

      const product = await tx.product.findUnique({ where: { id: item.productId } });
      if (!item.skuId) {
        stockBefore = product?.stock ?? 0;
      }

      const updatedProduct = await tx.product.update({
        where: { id: item.productId },
        data: { stock: { increment: line.quantity } },
      });
      if (!item.skuId) {
        stockAfter = updatedProduct.stock;
      }

      await tx.inventoryLog.create({
        data: {
          productId: item.productId,
          skuId: item.skuId,
          type: 'in',
          quantity: line.quantity,
          stockBefore,
          stockAfter,
          reason: 'return',
          relatedId: afterSaleId,
          relatedType: 'after_sale_return',
        },
      });

      await tx.orderItem.update({
        where: { id: item.id },
        data: { returnedQuantity: { increment: line.quantity } },
      });
    }
  }
}
