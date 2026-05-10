import {
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PromotionService } from './promotion.service';
import { CalculatePromotionDto } from './dto/promotion.dto';
import { CustomerAuthGuard } from '../auth/guards/customer-auth.guard';

@ApiTags('小程序端 - 优惠计算')
@ApiBearerAuth()
@Controller('store/promotions')
@UseGuards(CustomerAuthGuard)
export class PromotionController {
  constructor(private readonly promotionService: PromotionService) {}

  @Post('calculate')
  @ApiOperation({ summary: '预计算订单优惠' })
  async calculate(@Body() dto: CalculatePromotionDto, @Req() req: any) {
    return this.promotionService.calculateOrderPromotions({
      customerId: req.user.id,
      items: dto.items,
      customerCouponId: dto.customerCouponId,
    });
  }
}
