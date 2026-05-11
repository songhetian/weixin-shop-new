import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { InventoryService } from '../inventory/inventory.service';
import { ProductService } from '../product/product.service';
import { CartService } from '../cart/cart.service';
import { Prisma } from '@prisma/client';

import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { EventsGateway } from '../events/events.gateway';

@Injectable()
export class OrderService {
  constructor(
    private prisma: PrismaService,
    private inventoryService: InventoryService,
    private productService: ProductService,
    private cartService: CartService,
    private eventsGateway: EventsGateway,
    @InjectQueue('order') private orderQueue: Queue,
  ) {}

  /**
   * 生成订单号
   */
  private generateOrderNo(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const random = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
    return `${year}${month}${day}${random}`;
  }

  /**
   * 创建订单
   */
  async create(customerId: string, data: {
    addressId: string;
    items: { productId: string; skuId?: string; quantity: number }[];
    remark?: string;
  }) {
    const orderNo = this.generateOrderNo();

    return this.prisma.$transaction(async (tx) => {
      let totalAmount = new Prisma.Decimal(0);

      // 1. 验证并准备订单项（快照）
      const orderItems = [];
      for (const item of data.items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
          include: { skus: true },
        });

        if (!product || product.status !== 'active') {
          throw new BadRequestException(`商品 ${item.productId} 已下架或不存在`);
        }

        let price = product.price;
        
        if (item.skuId) {
          const sku = product.skus.find((s) => s.id === item.skuId);
          if (!sku) throw new BadRequestException(`SKU ${item.skuId} 不存在`);
          price = sku.price;
        }

        const subtotal = price.mul(item.quantity);
        totalAmount = totalAmount.add(subtotal);

        orderItems.push({
          productId: item.productId,
          skuId: item.skuId || null,
          name: product.name,
          thumbnail: product.thumbnail,
          price,
          quantity: item.quantity,
          subtotal,
        });

        // 2. 锁定库存
        if (item.skuId) {
          const sku = await tx.productSku.findUnique({ where: { id: item.skuId } });
          if (!sku || sku.stock < item.quantity) throw new BadRequestException(`库存不足: ${product.name}`);
          await tx.productSku.update({
            where: { id: item.skuId },
            data: { stock: { decrement: item.quantity } },
          });
        }
        
        const prod = await tx.product.findUnique({ where: { id: item.productId } });
        if (!prod || prod.stock < item.quantity) throw new BadRequestException(`库存不足: ${product.name}`);
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });

        // 记录库存日志
        await tx.inventoryLog.create({
          data: {
            productId: item.productId,
            skuId: item.skuId || null,
            type: 'lock',
            quantity: -item.quantity,
            stockBefore: prod.stock,
            stockAfter: prod.stock - item.quantity,
            reason: 'sale',
            relatedId: orderNo,
            relatedType: 'order',
          },
        });
      }

      // 3. 创建订单
      const order = await tx.order.create({
        data: {
          orderNo,
          customerId,
          addressId: data.addressId,
          totalAmount,
          finalAmount: totalAmount,
          remark: data.remark,
          status: 'pending',
          items: {
            create: orderItems,
          },
        },
        include: {
          items: true,
        },
      });

      // 4. 清空购物车对应项
      const cart = await tx.cart.findUnique({ where: { customerId } });
      if (cart) {
        await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      }

      // 5. 投递延时取消任务 (30分钟后执行)
      await this.orderQueue.add('cancel-timeout', 
        { orderId: order.id }, 
        { delay: 30 * 60 * 1000, removeOnComplete: true }
      );

      // 6. 实时通知管理员
      this.eventsGateway.notifyAdmins('new-order', {
        orderId: order.id,
        orderNo: order.orderNo,
        amount: order.finalAmount,
        customer: order.customerId,
      });

      return order;
    });
  }

  /**
   * 支付订单
   */
  async pay(orderId: string) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order || order.status !== 'pending') {
      throw new BadRequestException('订单状态异常，无法支付');
    }

    return this.prisma.order.update({
      where: { id: orderId },
      data: {
        status: 'paid',
        paidAt: new Date(),
      },
    });
  }

  /**
   * 订单发货
   */
  async ship(orderId: string, data: { expressCompanyId: string; trackingNo: string }) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order || order.status !== 'paid') {
      throw new BadRequestException('订单未支付或已处理，无法发货');
    }

    return this.prisma.$transaction(async (tx) => {
      const updatedOrder = await tx.order.update({
        where: { id: orderId },
        data: {
          status: 'shipped',
          shippedAt: new Date(),
        },
      });

      await tx.shipment.create({
        data: {
          orderId,
          expressCompanyId: data.expressCompanyId,
          trackingNo: data.trackingNo,
          status: 'in_transit',
        },
      });

      return updatedOrder;
    });
  }

  /**
   * 确认收货
   */
  async complete(orderId: string) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order || order.status !== 'shipped') {
      throw new BadRequestException('订单未发货，无法确认收货');
    }

    return this.prisma.order.update({
      where: { id: orderId },
      data: {
        status: 'completed',
        completedAt: new Date(),
      },
    });
  }

  /**
   * 取消订单
   */
  async cancel(orderId: string, reason?: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) throw new NotFoundException('订单不存在');
    if (!['pending', 'paid'].includes(order.status)) {
      throw new BadRequestException('当前状态下订单不可取消');
    }

    return this.prisma.$transaction(async (tx) => {
      for (const item of order.items) {
        let stockBefore = 0;
        let stockAfter = 0;

        if (item.skuId) {
          const sku = await tx.productSku.findUnique({ where: { id: item.skuId } });
          stockBefore = sku?.stock || 0;
          const updatedSku = await tx.productSku.update({
            where: { id: item.skuId },
            data: { stock: { increment: item.quantity } },
          });
          stockAfter = updatedSku.stock;
        }

        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (!item.skuId) stockBefore = product?.stock || 0;
        
        const updatedProduct = await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
        
        if (!item.skuId) stockAfter = updatedProduct.stock;

        await tx.inventoryLog.create({
          data: {
            productId: item.productId,
            skuId: item.skuId,
            type: 'unlock',
            quantity: item.quantity,
            stockBefore,
            stockAfter,
            reason: 'return',
            relatedId: order.orderNo,
            relatedType: 'order_cancel',
          },
        });
      }

      return tx.order.update({
        where: { id: orderId },
        data: {
          status: 'cancelled',
          cancelledAt: new Date(),
          remark: reason ? `${order.remark || ''} [取消原因: ${reason}]` : order.remark,
        },
      });
    });
  }

  /**
   * 查询订单列表
   */
  async findAll(params: {
    customerId?: string;
    status?: string;
    skip?: number;
    take?: number;
  }) {
    const { customerId, status, skip, take } = params;
    return this.prisma.order.findMany({
      where: {
        customerId,
        status,
      },
      include: {
        items: true,
        address: true,
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });
  }

  /**
   * 查询订单详情
   */
  async findOne(id: string) {
    return this.prisma.order.findUnique({
      where: { id },
      include: {
        items: true,
        address: true,
        shipment: {
          include: { expressCompany: true },
        },
        payment: true,
      },
    });
  }

  /**
   * 处理超时订单
   */
  async handleTimeoutOrders() {
    const timeout = new Date(Date.now() - 30 * 60 * 1000);
    const pendingOrders = await this.prisma.order.findMany({
      where: {
        status: 'pending',
        createdAt: { lt: timeout },
      },
    });

    for (const order of pendingOrders) {
      await this.cancel(order.id, '订单超时未支付自动取消');
    }

    return pendingOrders.length;
  }
}
