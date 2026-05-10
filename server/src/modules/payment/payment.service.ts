import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { OrderService } from '../order/order.service';
import { Prisma } from '@prisma/client';
import * as crypto from 'crypto';

@Injectable()
export class PaymentService {
  constructor(
    private prisma: PrismaService,
    private orderService: OrderService,
  ) {}

  /**
   * 创建支付记录并生成微信支付参数
   */
  async createPayment(orderId: string, customerId: string) {
    const order = await this.orderService.findOne(orderId);
    if (!order || order.customerId !== customerId) {
      throw new NotFoundException('订单不存在');
    }
    if (order.status !== 'pending') {
      throw new BadRequestException('订单状态异常，无法支付');
    }

    // 1. 检查是否已有支付记录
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

    // 2. 模拟生成微信支付参数 (JSAPI)
    // 实际应调用微信 SDK: wxpay.transactions_jsapi({...})
    const payParams = {
      appId: 'mock_appid',
      timeStamp: Math.floor(Date.now() / 1000).toString(),
      nonceStr: crypto.randomBytes(16).toString('hex'),
      package: `prepay_id=mock_prepay_id_${payment.paymentNo}`,
      signType: 'RSA',
      paySign: 'mock_signature',
    };

    return payParams;
  }

  /**
   * 处理微信支付回调
   */
  async handleWechatCallback(notifyData: any) {
    // 1. 验证签名 (实际应使用微信 SDK 验证)
    // 2. 解析数据
    const { out_trade_no, transaction_id, trade_state } = notifyData;
    // out_trade_no 对应我们的 paymentNo

    if (trade_state !== 'SUCCESS') {
      return { code: 'FAIL', message: 'Payment failed' };
    }

    return this.prisma.$transaction(async (tx) => {
      // 3. 更新支付记录状态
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

      // 4. 更新订单状态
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
   * 发起退款
   */
  async refund(orderId: string, amount?: number, reason?: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { orderId },
      include: { order: true },
    });

    if (!payment || payment.status !== 'success') {
      throw new BadRequestException('未找到成功的支付记录，无法退款');
    }

    const refundAmount = amount || Number(payment.amount);

    return this.prisma.$transaction(async (tx) => {
      // 1. 创建退款记录
      const refundRecord = await tx.refundRecord.create({
        data: {
          refundNo: `REF${Date.now()}${Math.floor(Math.random() * 1000)}`,
          orderId,
          refundAmount: new Prisma.Decimal(refundAmount),
          actualAmount: new Prisma.Decimal(refundAmount),
          method: 'wechat',
          status: 'pending',
          reason: reason || '用户申请退款',
        },
      });

      // 2. 调用微信退款 API (Mocked)
      // 实际应调用微信 SDK: wxpay.refunds({...})
      
      // 3. 更新退款记录和订单状态
      await tx.refundRecord.update({
        where: { id: refundRecord.id },
        data: {
          status: 'success',
          thirdPartyNo: `mock_refund_id_${refundRecord.refundNo}`,
          completedAt: new Date(),
        },
      });

      // 如果是全额退款，可以考虑更新订单状态为已取消或已退款
      // 具体的业务逻辑根据售后流程定

      return refundRecord;
    });
  }
}
