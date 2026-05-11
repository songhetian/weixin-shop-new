import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class RoleService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.role.findMany({
      include: {
        _count: {
          select: { admins: true },
        },
      },
    });
  }

  async findOne(id: string) {
    const role = await this.prisma.role.findUnique({
      where: { id },
    });
    if (!role) throw new NotFoundException('角色不存在');
    return role;
  }

  async create(data: { name: string; description?: string; permissions: string[] }) {
    return this.prisma.role.create({
      data: {
        ...data,
        permissions: data.permissions as any,
      },
    });
  }

  async update(id: string, data: { name?: string; description?: string; permissions?: string[] }) {
    return this.prisma.role.update({
      where: { id },
      data: {
        ...data,
        permissions: data.permissions ? (data.permissions as any) : undefined,
      },
    });
  }

  async remove(id: string) {
    // 检查是否有管理员关联
    const count = await this.prisma.admin.count({ where: { roleId: id } });
    if (count > 0) throw new Error('该角色下有关联管理员，无法删除');

    return this.prisma.role.delete({
      where: { id },
    });
  }
}
