import { Module } from '@nestjs/common';
import { PromotionService } from './promotion.service';
import { CouponService } from './coupon.service';
import { DiscountService } from './discount.service';
import { PromotionController } from './promotion.controller';
import { PrismaModule } from '../../common/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [PromotionController],
  providers: [PromotionService, CouponService, DiscountService],
  exports: [PromotionService, CouponService, DiscountService],
})
export class PromotionModule {}
