import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { OrderService } from '../order/order.service';
import { Prisma } from '@prisma/client';
import * as crypto from 'crypto';

export interface RefundParams {
  orderId: string;
  amount?: number;
  reason?: string;
  afterSaleId?: string;
}

@Injectable()
export class PaymentService {
  constructor(
    private prisma: PrismaService,
    private orderService: OrderService,
  ) {}

  async createPayment(orderId: string, customerId: string) {
    const order = await this.orderService.findOne(orderId);
    if (!order || order.customerId !== customerId) {
      throw new NotFoundException('Order not found');
    }
    if (order.status !== 'pending') {
      throw new BadRequestException('Invalid order status for payment');
    }

    let payment = await this.prisma.payment.findUnique({
      where: { orderId },
    });

    if (!payment) {
      payment = await this.prisma.payment.create({
        data: {
          orderId,
          paymentNo: `PAY${Date.now()}${Math.floor(Math.random() * 1000)}`,
          method: 'wechat',
          amount: order.finalAmount,
          status: 'pending',
        },
      });
    }

    return {
      appId: 'mock_appid',
      timeStamp: Math.floor(Date.now() / 1000).toString(),
      nonceStr: crypto.randomBytes(16).toString('hex'),
      package: `prepay_id=mock_prepay_id_${payment.paymentNo}`,
      signType: 'RSA',
      paySign: 'mock_signature',
    };
  }

  async mockPay(orderId: string, customerId: string) {
    if (process.env.NODE_ENV === 'production') {
      throw new BadRequestException('Mock pay is disabled in production');
    }

    const order = await this.orderService.findOne(orderId);
    if (!order || order.customerId !== customerId) {
      throw new NotFoundException('Order not found');
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.payment.upsert({
        where: { orderId },
        update: {
          status: 'success',
          paidAt: new Date(),
          transactionId: `mock_tx_${Date.now()}`,
        },
        create: {
          orderId,
          paymentNo: `PAY_MOCK_${Date.now()}`,
          method: 'mock',
          amount: order.finalAmount,
          status: 'success',
          paidAt: new Date(),
          transactionId: `mock_tx_${Date.now()}`,
        },
      });

      return tx.order.update({
        where: { id: orderId },
        data: {
          status: 'paid',
          paidAt: new Date(),
          paymentMethod: 'mock',
        },
      });
    });
  }

  async handleWechatCallback(notifyData: any) {
    const { out_trade_no, transaction_id, trade_state } = notifyData;

    if (trade_state !== 'SUCCESS') {
      return { code: 'FAIL', message: 'Payment failed' };
    }

    return this.prisma.$transaction(async (tx) => {
      const payment = await tx.payment.findUnique({
        where: { paymentNo: out_trade_no },
      });

      if (!payment || payment.status === 'success') {
        return { code: 'SUCCESS', message: 'Already processed' };
      }

      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: 'success',
          transactionId: transaction_id,
          paidAt: new Date(),
        },
      });

      await tx.order.update({
        where: { id: payment.orderId },
        data: {
          status: 'paid',
          paidAt: new Date(),
          paymentMethod: 'wechat',
        },
      });

      return { code: 'SUCCESS', message: 'OK' };
    });
  }

  /**
   * ??? Prisma ?????????????????????????
   */
  async refundInTransaction(tx: Prisma.TransactionClient, params: RefundParams) {
    const { orderId, reason, afterSaleId } = params;
    const payment = await tx.payment.findUnique({
      where: { orderId },
      include: { order: true },
    });

    if (!payment || payment.status !== 'success') {
      throw new BadRequestException('No successful payment for this order; cannot refund');
    }

    const paidTotal = new Prisma.Decimal(payment.amount);
    const agg = await tx.refundRecord.aggregate({
      where: { orderId, status: 'success' },
      _sum: { actualAmount: true },
    });
    const alreadyRefunded = new Prisma.Decimal(agg._sum.actualAmount ?? 0);
    const remaining = paidTotal.minus(alreadyRefunded);

    if (remaining.lte(0)) {
      throw new BadRequestException('Order payment is already fully refunded');
    }

    let refundAmountDec: Prisma.Decimal;
    if (params.amount != null && !Number.isNaN(Number(params.amount))) {
      refundAmountDec = new Prisma.Decimal(params.amount);
    } else {
      refundAmountDec = remaining;
    }

    if (refundAmountDec.lte(0)) {
      throw new BadRequestException('Refund amount must be positive');
    }
    if (refundAmountDec.gt(remaining)) {
      throw new BadRequestException(
        `Refund exceeds remaining refundable amount (${remaining.toString()} yuan)`,
      );
    }

    const refundRecord = await tx.refundRecord.create({
      data: {
        refundNo: `REF${Date.now()}${Math.floor(Math.random() * 1000)}`,
        orderId,
        afterSaleId: afterSaleId ?? null,
        refundAmount: refundAmountDec,
        actualAmount: refundAmountDec,
        refundFee: new Prisma.Decimal(0),
        method: 'wechat',
        status: 'pending',
        reason: reason || 'Customer refund request',
      },
    });

    await tx.refundRecord.update({
      where: { id: refundRecord.id },
      data: {
        status: 'success',
        thirdPartyNo: `mock_refund_id_${refundRecord.refundNo}`,
        completedAt: new Date(),
        processedAt: new Date(),
      },
    });

    const newTotalRefunded = alreadyRefunded.plus(refundAmountDec);
    if (newTotalRefunded.gte(paidTotal)) {
      await tx.order.update({
        where: { id: orderId },
        data: { status: 'refunded' },
      });
    }

    return tx.refundRecord.findUnique({ where: { id: refundRecord.id } });
  }

  async refund(params: RefundParams) {
    return this.prisma.$transaction((tx) => this.refundInTransaction(tx, params));
  }
}
