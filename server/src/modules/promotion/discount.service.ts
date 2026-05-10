import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class DiscountService {
  constructor(private prisma: PrismaService) {}

  /**
   * 获取当前生效的折扣规则
   */
  async getActiveRules() {
    const now = new Date();
    return this.prisma.discountRule.findMany({
      where: {
        isActive: true,
        startAt: { lte: now },
        endAt: { gte: now },
      },
    });
  }

  /**
   * 计算自动折扣金额
   */
  calculateAutoDiscounts(orderItems: any[], rules: any[]) {
    let totalDiscount = new Prisma.Decimal(0);
    const appliedRules = [];

    for (const rule of rules) {
      let ruleDiscount = new Prisma.Decimal(0);
      const scope = rule.scope as any;
      
      // 过滤出符合规则范围的商品
      const applicableItems = orderItems.filter((item) => {
        if (!scope) return true;
        if (scope.type === 'category' && !scope.ids.includes(item.categoryId)) return false;
        if (scope.type === 'product' && !scope.ids.includes(item.productId)) return false;
        return true;
      });

      if (applicableItems.length === 0) continue;

      if (rule.type === 'full_reduction') {
        // 满减规则，rules 结构: [{ threshold: 100, reduction: 10 }, { threshold: 200, reduction: 25 }]
        const totalAmount = applicableItems.reduce(
          (sum, item) => sum.add(new Prisma.Decimal(item.price).mul(item.quantity)),
          new Prisma.Decimal(0),
        );

        const config = (rule.rules as any[]).sort((a, b) => b.threshold - a.threshold);
        const match = config.find((c) => totalAmount.gte(c.threshold));
        if (match) {
          ruleDiscount = new Prisma.Decimal(match.reduction);
        }
      } else if (rule.type === 'multi_buy') {
        // 多件折扣，rules 结构: [{ quantity: 2, discount: 0.9 }, { quantity: 3, discount: 0.8 }]
        const totalQuantity = applicableItems.reduce((sum, item) => sum + item.quantity, 0);
        const config = (rule.rules as any[]).sort((a, b) => b.quantity - a.quantity);
        const match = config.find((c) => totalQuantity >= c.quantity);
        
        if (match) {
          const totalAmount = applicableItems.reduce(
            (sum, item) => sum.add(new Prisma.Decimal(item.price).mul(item.quantity)),
            new Prisma.Decimal(0),
          );
          ruleDiscount = totalAmount.mul(new Prisma.Decimal(1).sub(match.discount));
        }
      }

      if (ruleDiscount.gt(0)) {
        totalDiscount = totalDiscount.add(ruleDiscount);
        appliedRules.push({ id: rule.id, name: rule.name, discount: ruleDiscount });
      }
    }

    return { totalDiscount, appliedRules };
  }
}
