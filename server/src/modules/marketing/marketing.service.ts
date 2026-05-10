import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class MarketingService {
  constructor(private prisma: PrismaService) {}

  // ==================== 优惠券管理 ====================

  async createCoupon(data: Prisma.CouponCreateInput) {
    return this.prisma.coupon.create({ data });
  }

  async findAllCoupons(params: { skip?: number; take?: number; isActive?: boolean }) {
    const { skip, take, isActive } = params;
    return this.prisma.coupon.findMany({
      where: isActive !== undefined ? { isActive } : {},
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateCoupon(id: string, data: Prisma.CouponUpdateInput) {
    return this.prisma.coupon.update({
      where: { id },
      data,
    });
  }

  /**
   * 发放优惠券给用户
   */
  async distributeCoupon(couponId: string, customerId: string) {
    const coupon = await this.prisma.coupon.findUnique({ where: { id: couponId } });
    if (!coupon || !coupon.isActive) throw new BadRequestException('优惠券不存在或已停用');
    if (coupon.receivedCount >= coupon.totalCount) throw new BadRequestException('优惠券已领完');

    return this.prisma.$transaction(async (tx) => {
      // 1. 检查用户领券限制
      const count = await tx.customerCoupon.count({
        where: { customerId, couponId },
      });
      if (count >= coupon.limitPerUser) throw new BadRequestException('已达到领券上限');

      // 2. 创建关联
      const customerCoupon = await tx.customerCoupon.create({
        data: {
          customerId,
          couponId,
          status: 'unused',
          expiredAt: coupon.endAt,
        },
      });

      // 3. 更新已领数量
      await tx.coupon.update({
        where: { id: couponId },
        data: { receivedCount: { increment: 1 } },
      });

      return customerCoupon;
    });
  }

  // ==================== 折扣规则管理 ====================

  async createDiscountRule(data: Prisma.DiscountRuleCreateInput) {
    return this.prisma.discountRule.create({ data });
  }

  async findAllDiscountRules() {
    return this.prisma.discountRule.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateDiscountRule(id: string, data: Prisma.DiscountRuleUpdateInput) {
    return this.prisma.discountRule.update({
      where: { id },
      data,
    });
  }

  async removeDiscountRule(id: string) {
    return this.prisma.discountRule.delete({
      where: { id },
    });
  }
}
