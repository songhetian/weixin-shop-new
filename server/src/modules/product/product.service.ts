import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { Prisma, Product } from '@prisma/client';

@Injectable()
export class ProductService {
  constructor(private prisma: PrismaService) {}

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

    return this.prisma.product.findMany({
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
    });
  }

  async findOne(where: Prisma.ProductWhereUniqueInput, isAdmin = false) {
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

    return product;
  }

  async update(params: {
    where: Prisma.ProductWhereUniqueInput;
    data: Prisma.ProductUpdateInput;
  }) {
    const { where, data } = params;
    return this.prisma.product.update({
      data,
      where,
    });
  }

  async remove(where: Prisma.ProductWhereUniqueInput) {
    return this.prisma.product.update({
      where,
      data: {
        deletedAt: new Date(),
      },
    });
  }

  async hardDelete(where: Prisma.ProductWhereUniqueInput) {
    return this.prisma.product.delete({
      where,
    });
  }
}
