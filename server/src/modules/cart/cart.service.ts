import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { RedisService } from '../../common/redis/redis.service';
import { ProductService } from '../product/product.service';

@Injectable()
export class CartService {
  private readonly CACHE_PREFIX = 'cart:';
  private readonly CACHE_TTL = 120;

  constructor(
    private prisma: PrismaService,
    private redisService: RedisService,
    private productService: ProductService,
  ) {}

  private async invalidateCache(customerId: string) {
    await this.redisService.del(`${this.CACHE_PREFIX}${customerId}`);
  }

  /**
   * 获取或创建用户的购物车 ID
   */
  private async getOrCreateCartId(customerId: string): Promise<string> {
    let cart = await this.prisma.cart.findUnique({
      where: { customerId },
    });

    if (!cart) {
      cart = await this.prisma.cart.create({
        data: { customerId },
      });
    }

    return cart.id;
  }

  /**
   * 添加商品到购物车
   */
  async addToCart(customerId: string, productId: string, skuId: string | null, quantity: number) {
    // 1. 验证商品状态
    const product = await this.productService.findOne({ id: productId });
    if (!product || product.status !== 'active') {
      throw new BadRequestException('商品已下架或不存在');
    }

    // 2. 验证库存
    if (skuId) {
      const sku = product.skus.find((s) => s.id === skuId);
      if (!sku || sku.stock < quantity) {
        throw new BadRequestException('商品库存不足');
      }
    } else if (product.stock < quantity) {
      throw new BadRequestException('商品库存不足');
    }

    const cartId = await this.getOrCreateCartId(customerId);

    // 3. 检查购物车中是否已存在该商品
    const existingItem = await this.prisma.cartItem.findFirst({
      where: {
        cartId,
        productId,
        skuId: skuId || null,
      },
    });

    if (existingItem) {
      return this.prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity },
      });
    }

    return this.prisma.cartItem.create({
      data: {
        cartId,
        productId,
        skuId: skuId || null,
        quantity,
      },
    });
  }

  /**
   * 获取购物车内容
   */
  async getCart(customerId: string) {
    const cacheKey = `${this.CACHE_PREFIX}${customerId}`;
    const cachedCart = await this.redisService.getJson(cacheKey);
    if (cachedCart) {
      return cachedCart;
    }

    const cart = await this.prisma.cart.findUnique({
      where: { customerId },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                thumbnail: true,
                price: true,
                status: true,
                visibility: true,
              },
            },
            sku: {
              select: {
                id: true,
                name: true,
                price: true,
                stock: true,
              },
            },
          },
        },
      },
    });

    const result = cart || { items: [] };
    await this.redisService.setJson(cacheKey, result, this.CACHE_TTL);
    return result;
  }

  /**
   * 更新购物车商品数量
   */
  async updateQuantity(customerId: string, itemId: string, quantity: number) {
    if (quantity <= 0) {
      return this.removeItem(customerId, itemId);
    }

    const item = await this.prisma.cartItem.findUnique({
      where: { id: itemId },
      include: { cart: true },
    });

    if (!item || item.cart.customerId !== customerId) {
      throw new NotFoundException('购物车商品不存在');
    }

    const result = await this.prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
    });
    await this.invalidateCache(customerId);
    return result;
  }

  /**
   * 删除购物车商品
   */
  async removeItem(customerId: string, itemId: string) {
    const item = await this.prisma.cartItem.findUnique({
      where: { id: itemId },
      include: { cart: true },
    });

    if (!item || item.cart.customerId !== customerId) {
      throw new NotFoundException('购物车商品不存在');
    }

    const result = await this.prisma.cartItem.delete({
      where: { id: itemId },
    });
    await this.invalidateCache(customerId);
    return result;
  }

  /**
   * 清空购物车
   */
  async clearCart(customerId: string) {
    const cart = await this.prisma.cart.findUnique({
      where: { customerId },
    });

    if (cart) {
      const result = await this.prisma.cartItem.deleteMany({
        where: { cartId: cart.id },
      });
      await this.invalidateCache(customerId);
      return result;
    }
  }
}
