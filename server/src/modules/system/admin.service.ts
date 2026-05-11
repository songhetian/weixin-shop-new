import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async findAll(params: { skip?: number; take?: number; keyword?: string }) {
    const { skip, take, keyword } = params;
    const where = keyword
      ? {
          OR: [
            { name: { contains: keyword } },
            { email: { contains: keyword } },
          ],
        }
      : {};

    const [items, total] = await Promise.all([
      this.prisma.admin.findMany({
        skip,
        take,
        where,
        include: {
          role: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.admin.count({ where }),
    ]);

    return { items, total };
  }

  async findOne(id: string) {
    const admin = await this.prisma.admin.findUnique({
      where: { id },
      include: { role: true },
    });
    if (!admin) throw new NotFoundException('账号不存在');
    return admin;
  }

  async create(data: any) {
    const { password, ...rest } = data;
    const hashedPassword = await bcrypt.hash(password, 10);

    return this.prisma.admin.create({
      data: {
        ...rest,
        password: hashedPassword,
      },
    });
  }

  async update(id: string, data: any) {
    const { password, ...rest } = data;
    const updateData: any = { ...rest };

    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    return this.prisma.admin.update({
      where: { id },
      data: updateData,
    });
  }

  async remove(id: string) {
    // 禁止删除最后一个超级管理员（逻辑视实际情况定，这里先实现基础删除）
    return this.prisma.admin.delete({
      where: { id },
    });
  }
}
