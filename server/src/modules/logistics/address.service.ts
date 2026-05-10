import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class AddressService {
  constructor(private prisma: PrismaService) {}

  async create(customerId: string, data: Prisma.AddressCreateWithoutCustomerInput) {
    return this.prisma.$transaction(async (tx) => {
      // 如果设置为默认地址，先将该用户其他地址设为非默认
      if (data.isDefault) {
        await tx.address.updateMany({
          where: { customerId, isDefault: true },
          data: { isDefault: false },
        });
      }

      return tx.address.create({
        data: {
          ...data,
          customerId,
        },
      });
    });
  }

  async findAll(customerId: string) {
    return this.prisma.address.findMany({
      where: { customerId },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async findOne(customerId: string, id: string) {
    const address = await this.prisma.address.findFirst({
      where: { id, customerId },
    });
    if (!address) throw new NotFoundException('地址不存在');
    return address;
  }

  async update(customerId: string, id: string, data: Prisma.AddressUpdateInput) {
    return this.prisma.$transaction(async (tx) => {
      if (data.isDefault) {
        await tx.address.updateMany({
          where: { customerId, isDefault: true, NOT: { id } },
          data: { isDefault: false },
        });
      }

      return tx.address.update({
        where: { id, customerId },
        data,
      });
    });
  }

  async remove(customerId: string, id: string) {
    return this.prisma.address.delete({
      where: { id, customerId },
    });
  }

  async setDefault(customerId: string, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await tx.address.updateMany({
        where: { customerId, isDefault: true },
        data: { isDefault: false },
      });

      return tx.address.update({
        where: { id, customerId },
        data: { isDefault: true },
      });
    });
  }
}
