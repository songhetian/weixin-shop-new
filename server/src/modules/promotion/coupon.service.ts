import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class CouponService {
  constructor(private prisma: PrismaService) {}

  /**
   * 验证优惠券是否可用
   */
  async validateCoupon(customerId: string, customerCouponId: string, orderItems: any[]) {
    const customerCoupon = await this.prisma.customerCoupon.findUnique({
      where: { id: customerCouponId },
      include: { coupon: true },
    });

    if (!customerCoupon || customerCoupon.customerId !== customerId) {
      throw new BadRequestException('优惠券不存在');
    }

    if (customerCoupon.status !== 'unused') {
      throw new BadRequestException('优惠券已使用或已过期');
    }

    const { coupon } = customerCoupon;
    const now = new Date();

    if (now < coupon.startAt || now > coupon.endAt || !coupon.isActive) {
      throw new BadRequestException('优惠券不在有效期内');
    }

    // 计算符合优惠券范围的商品总额
    let applicableTotal = new Prisma.Decimal(0);
    const scope = coupon.scope as any;

    for (const item of orderItems) {
      let isApplicable = true;
      if (scope) {
        if (scope.type === 'category' && !scope.ids.includes(item.categoryId)) {
          isApplicable = false;
        } else if (scope.type === 'product' && !scope.ids.includes(item.productId)) {
          isApplicable = false;
        }
      }

      if (isApplicable) {
        applicableTotal = applicableTotal.add(new Prisma.Decimal(item.price).mul(item.quantity));
      }
    }

    if (coupon.threshold && applicableTotal.lt(coupon.threshold)) {
      throw new BadRequestException(`未达到优惠券使用门槛: ${coupon.threshold}`);
    }

    return { customerCoupon, applicableTotal };
  }

  /**
   * 计算优惠券减免金额
   */
  calculateDiscount(coupon: any, applicableTotal: Prisma.Decimal): Prisma.Decimal {
    let discountAmount = new Prisma.Decimal(0);

    if (coupon.type === 'discount') {
      // 折扣券，value 为 0-1 之间的小数
      discountAmount = applicableTotal.mul(new Prisma.Decimal(1).sub(coupon.value));
    } else {
      // 满减、无门槛等固定金额券
      discountAmount = coupon.value;
    }

    // 减免金额不能超过符合条件的商品总额
    return Prisma.Decimal.min(discountAmount, applicableTotal);
  }
}
