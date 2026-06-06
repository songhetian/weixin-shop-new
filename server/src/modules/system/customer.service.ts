import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class CustomerService {
  constructor(private prisma: PrismaService) {}

  async findAll(params: { skip?: number; take?: number; keyword?: string; isInternal?: boolean }) {
    const { skip, take, keyword, isInternal } = params;
    const where: any = { deletedAt: null };
    
    if (keyword) {
      where.OR = [
        { name: { contains: keyword } },
        { phone: { contains: keyword } },
        { email: { contains: keyword } },
      ];
    }
    
    if (isInternal !== undefined) {
      where.isInternal = isInternal;
    }

    const [items, total] = await Promise.all([
      this.prisma.customer.findMany({
        skip,
        take,
        where,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.customer.count({ where }),
    ]);

    return { items, total };
  }

  async updateInternalStatus(id: string, isInternal: boolean) {
    return this.prisma.customer.update({
      where: { id },
      data: { isInternal },
    });
  }
}
