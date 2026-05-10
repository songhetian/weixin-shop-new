import { Injectable } from '@nestjs/common';
import { CouponService } from './coupon.service';
import { DiscountService } from './discount.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class PromotionService {
  constructor(
    private couponService: CouponService,
    private discountService: DiscountService,
  ) {}

  /**
   * 计算订单优惠
   */
  async calculateOrderPromotions(params: {
    customerId: string;
    items: { productId: string; categoryId: string; price: number; quantity: number }[];
    customerCouponId?: string;
  }) {
    const { customerId, items, customerCouponId } = params;

    // 1. 计算原始总额
    const originalTotal = items.reduce(
      (sum, item) => sum.add(new Prisma.Decimal(item.price).mul(item.quantity)),
      new Prisma.Decimal(0),
    );

    let currentTotal = originalTotal;
    let totalDiscount = new Prisma.Decimal(0);
    const promotionDetails = [];

    // 2. 计算自动折扣（如满减、多件折扣）
    const activeRules = await this.discountService.getActiveRules();
    const { totalDiscount: autoDiscount, appliedRules } = this.discountService.calculateAutoDiscounts(
      items,
      activeRules,
    );

    if (autoDiscount.gt(0)) {
      totalDiscount = totalDiscount.add(autoDiscount);
      currentTotal = currentTotal.sub(autoDiscount);
      promotionDetails.push(...appliedRules.map((r) => ({ type: 'discount_rule', ...r })));
    }

    // 3. 计算优惠券
    if (customerCouponId) {
      const { customerCoupon, applicableTotal } = await this.couponService.validateCoupon(
        customerId,
        customerCouponId,
        items,
      );

      // 注意：这里需要根据业务规则决定是基于原始总额还是折扣后总额计算优惠券
      // 假设优惠券计算基于原始总额，但最终减免不能超过折扣后的 currentTotal
      const couponDiscount = this.couponService.calculateDiscount(
        customerCoupon.coupon,
        applicableTotal,
      );

      if (couponDiscount.gt(0)) {
        // 检查是否可叠加
        // 这里的简化逻辑：假设如果 appliedRules 中有不可叠加的，则不应用优惠券
        // 实际开发中需要更细致的 stackable 检查
        const canStack = appliedRules.every((r) => r.canStack !== false);
        
        if (canStack) {
          const actualCouponDiscount = Prisma.Decimal.min(couponDiscount, currentTotal);
          totalDiscount = totalDiscount.add(actualCouponDiscount);
          currentTotal = currentTotal.sub(actualCouponDiscount);
          promotionDetails.push({
            type: 'coupon',
            id: customerCoupon.id,
            name: customerCoupon.coupon.name,
            discount: actualCouponDiscount,
          });
        }
      }
    }

    return {
      originalTotal,
      totalDiscount,
      finalAmount: Prisma.Decimal.max(currentTotal, 0),
      promotionDetails,
    };
  }
}
