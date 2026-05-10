import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { MarketingService } from './marketing.service';
import { AdminAuthGuard } from '../auth/guards/admin-auth.guard';
import { Prisma } from '@prisma/client';

@ApiTags('管理端 - 营销管理')
@ApiBearerAuth()
@Controller('admin/marketing')
@UseGuards(AdminAuthGuard)
export class MarketingAdminController {
  constructor(private readonly marketingService: MarketingService) {}

  // ==================== 优惠券接口 ====================

  @Post('coupons')
  @ApiOperation({ summary: '创建优惠券' })
  async createCoupon(@Body() data: Prisma.CouponCreateInput) {
    return this.marketingService.createCoupon(data);
  }

  @Get('coupons')
  @ApiOperation({ summary: '获取优惠券列表' })
  async findAllCoupons(
    @Query('skip') skip?: number,
    @Query('take') take?: number,
    @Query('isActive') isActive?: boolean,
  ) {
    return this.marketingService.findAllCoupons({
      skip: skip ? +skip : 0,
      take: take ? +take : 10,
      isActive: isActive !== undefined ? isActive === true : undefined,
    });
  }

  @Patch('coupons/:id')
  @ApiOperation({ summary: '更新优惠券' })
  async updateCoupon(@Param('id') id: string, @Body() data: Prisma.CouponUpdateInput) {
    return this.marketingService.updateCoupon(id, data);
  }

  @Post('coupons/:id/distribute')
  @ApiOperation({ summary: '发放优惠券给指定用户' })
  async distributeCoupon(@Param('id') id: string, @Body('customerId') customerId: string) {
    return this.marketingService.distributeCoupon(id, customerId);
  }

  // ==================== 折扣规则接口 ====================

  @Post('discount-rules')
  @ApiOperation({ summary: '创建折扣规则' })
  async createDiscountRule(@Body() data: Prisma.DiscountRuleCreateInput) {
    return this.marketingService.createDiscountRule(data);
  }

  @Get('discount-rules')
  @ApiOperation({ summary: '获取折扣规则列表' })
  async findAllDiscountRules() {
    return this.marketingService.findAllDiscountRules();
  }

  @Patch('discount-rules/:id')
  @ApiOperation({ summary: '更新折扣规则' })
  async updateDiscountRule(@Param('id') id: string, @Body() data: Prisma.DiscountRuleUpdateInput) {
    return this.marketingService.updateDiscountRule(id, data);
  }

  @Delete('discount-rules/:id')
  @ApiOperation({ summary: '删除折扣规则' })
  async removeDiscountRule(@Param('id') id: string) {
    return this.marketingService.removeDiscountRule(id);
  }
}
