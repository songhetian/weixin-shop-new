import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class SkuService {
  constructor(private prisma: PrismaService) {}

  async create(data: Prisma.ProductSkuCreateInput) {
    return this.prisma.productSku.create({
      data,
    });
  }

  async findAll(params: {
    skip?: number;
    take?: number;
    cursor?: Prisma.ProductSkuWhereUniqueInput;
    where?: Prisma.ProductSkuWhereInput;
    orderBy?: Prisma.ProductSkuOrderByWithRelationInput;
  }) {
    const { skip, take, cursor, where, orderBy } = params;
    return this.prisma.productSku.findMany({
      skip,
      take,
      cursor,
      where,
      orderBy,
    });
  }

  async findOne(where: Prisma.ProductSkuWhereUniqueInput) {
    return this.prisma.productSku.findUnique({
      where,
    });
  }

  async update(params: {
    where: Prisma.ProductSkuWhereUniqueInput;
    data: Prisma.ProductSkuUpdateInput;
  }) {
    const { where, data } = params;
    return this.prisma.productSku.update({
      data,
      where,
    });
  }

  async remove(where: Prisma.ProductSkuWhereUniqueInput) {
    return this.prisma.productSku.delete({
      where,
    });
  }

  async updateStock(id: string, quantity: number) {
    return this.prisma.productSku.update({
      where: { id },
      data: {
        stock: {
          increment: quantity,
        },
      },
    });
  }
}
