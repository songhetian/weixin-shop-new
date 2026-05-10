import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class OperationLogService {
  constructor(private prisma: PrismaService) {}

  async create(data: Prisma.OperationLogCreateInput) {
    return this.prisma.operationLog.create({ data });
  }

  async findAll(params: { skip?: number; take?: number; adminId?: string }) {
    const { skip, take, adminId } = params;
    return this.prisma.operationLog.findMany({
      where: adminId ? { adminId } : {},
      orderBy: { createdAt: 'desc' },
      skip,
      take,
      include: {
        admin: { select: { name: true, email: true } },
      },
    });
  }
}
