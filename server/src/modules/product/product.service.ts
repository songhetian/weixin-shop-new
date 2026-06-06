import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { RedisService } from '../../common/redis/redis.service';
import { Prisma, Product } from '@prisma/client';

@Injectable()
export class ProductService {
  private readonly CACHE_PREFIX = 'product:detail:';
  private readonly CACHE_TTL = 300;

  constructor(
    private prisma: PrismaService,
    private redisService: RedisService,
  ) {}

  async create(data: Prisma.ProductCreateInput) {
    return this.prisma.product.create({
      data,
    });
  }

  async findAll(params: {
    skip?: number;
    take?: number;
    cursor?: Prisma.ProductWhereUniqueInput;
    where?: Prisma.ProductWhereInput;
    orderBy?: Prisma.ProductOrderByWithRelationInput;
    isInternal?: boolean;
    isAdmin?: boolean;
  }) {
    const { skip, take, cursor, where, orderBy, isInternal, isAdmin } = params;

    const visibilityWhere: Prisma.ProductWhereInput = {};

    // If not admin, apply visibility and status filters
    if (!isAdmin) {
      visibilityWhere.status = 'active';
      visibilityWhere.deletedAt = null;

      if (isInternal === true) {
        visibilityWhere.visibility = { in: ['all', 'internal'] };
      } else if (isInternal === false) {
        visibilityWhere.visibility = { in: ['all', 'external'] };
      } else {
        // Guest or unspecified
        visibilityWhere.visibility = 'all';
      }
    }

    const [items, total] = await Promise.all([
      this.prisma.product.findMany({
        skip,
        take,
        cursor,
        where: {
          ...where,
          ...visibilityWhere,
        },
        orderBy,
        include: {
          category: true,
          skus: true,
        },
      }),
      this.prisma.product.count({
        where: {
          ...where,
          ...visibilityWhere,
        },
      }),
    ]);

    return { data: items, total };
  }

  async findOne(where: Prisma.ProductWhereUniqueInput, isAdmin = false) {
    const cacheKey = where.id ? `${this.CACHE_PREFIX}${where.id}` : null;

    // Try cache if querying by ID
    if (cacheKey) {
      const cachedProduct = await this.redisService.getJson<Product & { category: any; skus: any[] }>(cacheKey);
      if (cachedProduct) {
        // If not admin and product is soft-deleted, return null
        if (cachedProduct.deletedAt && !isAdmin) return null;
        return cachedProduct;
      }
    }

    const product = await this.prisma.product.findUnique({
      where,
      include: {
        category: true,
        skus: true,
      },
    });

    if (!product || (product.deletedAt && !isAdmin)) {
      return null;
    }

    // Store in cache if we have a key
    if (cacheKey) {
      await this.redisService.setJson(cacheKey, product, this.CACHE_TTL);
    }

    return product;
  }

  async update(params: {
    where: Prisma.ProductWhereUniqueInput;
    data: Prisma.ProductUpdateInput;
  }) {
    const { where, data } = params;
    const result = await this.prisma.product.update({
      data,
      where,
    });

    // Invalidate cache
    if (where.id) {
      await this.redisService.del(`${this.CACHE_PREFIX}${where.id}`);
    }

    return result;
  }

  async remove(where: Prisma.ProductWhereUniqueInput) {
    const result = await this.prisma.product.update({
      where,
      data: {
        deletedAt: new Date(),
      },
    });

    // Invalidate cache
    if (where.id) {
      await this.redisService.del(`${this.CACHE_PREFIX}${where.id}`);
    }

    return result;
  }

  async hardDelete(where: Prisma.ProductWhereUniqueInput) {
    const result = await this.prisma.product.delete({
      where,
    });

    // Invalidate cache
    if (where.id) {
      await this.redisService.del(`${this.CACHE_PREFIX}${where.id}`);
    }

    return result;
  }

  /**
   * 异步批量更新商品状态
   */
  async bulkUpdateStatusAsync(
    taskId: string,
    data: { ids: string[]; status: 'active' | 'inactive' },
  ) {
    // 使用 updateMany 进行批量更新
    const result = await this.prisma.product.updateMany({
      where: { id: { in: data.ids } },
      data: { status: data.status },
    });
    return result.count;
  }
}
