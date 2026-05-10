import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class HomeConfigService {
  constructor(private prisma: PrismaService) {}

  async create(data: Prisma.HomeConfigCreateInput) {
    return this.prisma.homeConfig.create({ data });
  }

  async findAll(type?: string) {
    return this.prisma.homeConfig.findMany({
      where: type ? { type } : {},
      orderBy: { sort: 'asc' },
    });
  }

  async update(id: string, data: Prisma.HomeConfigUpdateInput) {
    return this.prisma.homeConfig.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    return this.prisma.homeConfig.delete({
      where: { id },
    });
  }

  async updateSort(data: { id: string; sort: number }[]) {
    const promises = data.map((item) =>
      this.prisma.homeConfig.update({
        where: { id: item.id },
        data: { sort: item.sort },
      }),
    );
    return Promise.all(promises);
  }
}
