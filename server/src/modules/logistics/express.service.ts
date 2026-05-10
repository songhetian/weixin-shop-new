import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class ExpressCompanyService {
  constructor(private prisma: PrismaService) {}

  async create(data: Prisma.ExpressCompanyCreateInput) {
    return this.prisma.expressCompany.create({ data });
  }

  async findAll(isActive?: boolean) {
    return this.prisma.expressCompany.findMany({
      where: isActive !== undefined ? { isActive } : {},
      orderBy: { name: 'asc' },
    });
  }

  async update(id: string, data: Prisma.ExpressCompanyUpdateInput) {
    return this.prisma.expressCompany.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    return this.prisma.expressCompany.delete({ where: { id } });
  }
}

@Injectable()
export class ShippingTemplateService {
  constructor(private prisma: PrismaService) {}

  async create(data: Prisma.ShippingTemplateCreateInput) {
    return this.prisma.shippingTemplate.create({ data });
  }

  async findAll() {
    return this.prisma.shippingTemplate.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(id: string, data: Prisma.ShippingTemplateUpdateInput) {
    return this.prisma.shippingTemplate.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    return this.prisma.shippingTemplate.delete({ where: { id } });
  }

  /**
   * 计算运费
   */
  async calculateFreight(templateId: string, city: string, weight: number, quantity: number) {
    const template = await this.prisma.shippingTemplate.findUnique({
      where: { id: templateId },
    });

    if (!template || !template.isActive) return new Prisma.Decimal(0);

    const rules = template.rules as any[];
    // 查找匹配城市的规则，如果没有匹配的使用默认规则
    let rule = rules.find((r) => r.cities.includes(city)) || rules.find((r) => r.isDefault);

    if (!rule) return new Prisma.Decimal(0);

    let freight = new Prisma.Decimal(rule.firstFee);
    const value = template.type === 'weight' ? weight : quantity;

    if (value > rule.firstAmount) {
      const extra = Math.ceil((value - rule.firstAmount) / rule.extraAmount);
      freight = freight.add(new Prisma.Decimal(extra).mul(rule.extraFee));
    }

    // 检查满额包邮
    if (template.freeShippingThreshold && freight.gt(0)) {
      // 这里逻辑稍微复杂点，通常是订单总额达标包邮，需要传入订单总额
    }

    return freight;
  }
}
