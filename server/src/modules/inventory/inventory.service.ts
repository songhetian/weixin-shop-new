import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class InventoryService {
  constructor(private prisma: PrismaService) {}

  /**
   * 锁定库存
   * 当订单创建时调用，减少可用库存
   */
  async lock(params: {
    productId: string;
    skuId?: string;
    quantity: number;
    relatedId: string;
    relatedType: string;
    operatorId?: string;
  }) {
    const { productId, skuId, quantity, relatedId, relatedType, operatorId } = params;

    return this.prisma.$transaction(async (tx) => {
      // 1. 检查并更新 SKU 库存（如果存在 SKU）
      if (skuId) {
        const sku = await tx.productSku.findUnique({
          where: { id: skuId },
        });

        if (!sku || sku.stock < quantity) {
          throw new BadRequestException(`SKU 库存不足: ${sku?.name || skuId}`);
        }

        const updatedSku = await tx.productSku.update({
          where: { id: skuId },
          data: { stock: { decrement: quantity } },
        });

        // 记录日志
        await tx.inventoryLog.create({
          data: {
            productId,
            skuId,
            type: 'lock',
            quantity: -quantity,
            stockBefore: sku.stock,
            stockAfter: updatedSku.stock,
            reason: 'sale',
            relatedId,
            relatedType,
            operatorId,
          },
        });
      }

      // 2. 更新商品总库存
      const product = await tx.product.findUnique({
        where: { id: productId },
      });

      if (!product || product.stock < quantity) {
        throw new BadRequestException(`商品总库存不足: ${product?.name || productId}`);
      }

      const updatedProduct = await tx.product.update({
        where: { id: productId },
        data: { stock: { decrement: quantity } },
      });

      // 如果没有 SKU，记录商品级别的日志
      if (!skuId) {
        await tx.inventoryLog.create({
          data: {
            productId,
            type: 'lock',
            quantity: -quantity,
            stockBefore: product.stock,
            stockAfter: updatedProduct.stock,
            reason: 'sale',
            relatedId,
            relatedType,
            operatorId,
          },
        });
      }

      return updatedProduct;
    });
  }

  /**
   * 释放库存（解锁）
   * 当订单取消或超时未支付时调用，恢复可用库存
   */
  async release(params: {
    productId: string;
    skuId?: string;
    quantity: number;
    relatedId: string;
    relatedType: string;
    operatorId?: string;
  }) {
    const { productId, skuId, quantity, relatedId, relatedType, operatorId } = params;

    return this.prisma.$transaction(async (tx) => {
      if (skuId) {
        const sku = await tx.productSku.findUnique({
          where: { id: skuId },
        });

        const updatedSku = await tx.productSku.update({
          where: { id: skuId },
          data: { stock: { increment: quantity } },
        });

        await tx.inventoryLog.create({
          data: {
            productId,
            skuId,
            type: 'unlock',
            quantity,
            stockBefore: sku?.stock || 0,
            stockAfter: updatedSku.stock,
            reason: 'return',
            relatedId,
            relatedType,
            operatorId,
          },
        });
      }

      const product = await tx.product.findUnique({
        where: { id: productId },
      });

      const updatedProduct = await tx.product.update({
        where: { id: productId },
        data: { stock: { increment: quantity } },
      });

      if (!skuId) {
        await tx.inventoryLog.create({
          data: {
            productId,
            type: 'unlock',
            quantity,
            stockBefore: product?.stock || 0,
            stockAfter: updatedProduct.stock,
            reason: 'return',
            relatedId,
            relatedType,
            operatorId,
          },
        });
      }

      return updatedProduct;
    });
  }

  /**
   * 扣减库存（确认出库）
   * 通常在支付成功或发货时调用。如果之前已经 lock 过，则只需记录出库日志。
   */
  async deduct(params: {
    productId: string;
    skuId?: string;
    quantity: number;
    relatedId: string;
    relatedType: string;
    isPreviouslyLocked?: boolean;
    operatorId?: string;
  }) {
    const { productId, skuId, quantity, relatedId, relatedType, isPreviouslyLocked, operatorId } = params;

    if (isPreviouslyLocked) {
      // 如果之前已经锁定了，库存已经减过了，只需记录一个 out 日志（可选，或者更新之前的日志状态）
      // 这里我们记录一个 out 类型日志，但数量设为 0 或者不改变库存，仅作标记
      const currentStock = await this.getCurrentStock(productId, skuId);
      await this.prisma.inventoryLog.create({
        data: {
          productId,
          skuId,
          type: 'out',
          quantity: 0,
          stockBefore: currentStock,
          stockAfter: currentStock,
          reason: 'sale',
          relatedId,
          relatedType,
          operatorId,
          remark: 'Confirmed from previous lock',
        },
      });
      return;
    }

    // 如果之前没锁定，直接扣减
    return this.lock({ ...params, relatedType: relatedType || 'sale' });
  }

  /**
   * 调整库存（入库/出库/盘盈/盘亏）
   */
  async adjust(params: {
    productId: string;
    skuId?: string;
    quantity: number; // 正数为增加，负数为减少
    reason: string;
    operatorId: string;
    remark?: string;
  }) {
    const { productId, skuId, quantity, reason, operatorId, remark } = params;

    return this.prisma.$transaction(async (tx) => {
      let stockBefore = 0;
      let stockAfter = 0;

      if (skuId) {
        const sku = await tx.productSku.findUnique({ where: { id: skuId } });
        stockBefore = sku?.stock || 0;
        const updatedSku = await tx.productSku.update({
          where: { id: skuId },
          data: { stock: { increment: quantity } },
        });
        stockAfter = updatedSku.stock;
      }

      const product = await tx.product.findUnique({ where: { id: productId } });
      if (!skuId) stockBefore = product?.stock || 0;
      
      const updatedProduct = await tx.product.update({
        where: { id: productId },
        data: { stock: { increment: quantity } },
      });

      if (!skuId) stockAfter = updatedProduct.stock;

      await tx.inventoryLog.create({
        data: {
          productId,
          skuId,
          type: quantity >= 0 ? 'in' : 'out',
          quantity,
          stockBefore,
          stockAfter,
          reason,
          operatorId,
          remark,
        },
      });

      return updatedProduct;
    });
  }

  private async getCurrentStock(productId: string, skuId?: string): Promise<number> {
    if (skuId) {
      const sku = await this.prisma.productSku.findUnique({ where: { id: skuId } });
      return sku?.stock || 0;
    }
    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    return product?.stock || 0;
  }

  /**
   * 获取库存日志
   */
  async getLogs(params: {
    productId?: string;
    skuId?: string;
    type?: string;
    skip?: number;
    take?: number;
  }) {
    const { productId, skuId, type, skip, take } = params;
    return this.prisma.inventoryLog.findMany({
      where: {
        productId,
        skuId,
        type,
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
      include: {
        operator: {
          select: { name: true },
        },
      },
    });
  }
}
