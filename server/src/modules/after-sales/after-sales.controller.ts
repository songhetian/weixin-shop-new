import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AfterSalesService } from './after-sales.service';
import {
  CreateAfterSaleDto,
  UpdateReturnLogisticsDto,
} from './dto/after-sale.dto';
import { CustomerAuthGuard } from '../auth/guards/customer-auth.guard';
import { AdminAuthGuard } from '../auth/guards/admin-auth.guard';

@ApiTags('小程序端 - 售后')
@ApiBearerAuth()
@UseGuards(CustomerAuthGuard)
@Controller('store/after-sales')
export class AfterSalesStoreController {
  constructor(private readonly afterSalesService: AfterSalesService) {}

  @Post()
  @ApiOperation({ summary: '提交售后申请' })
  async create(@Body() dto: CreateAfterSaleDto, @Req() req: any) {
    return this.afterSalesService.create(req.user.id, {
      order: { connect: { id: dto.orderId } },
      type: dto.type,
      reason: dto.reason,
      description: dto.description ?? null,
      images: (dto.images ?? []) as any,
      refundAmount: dto.refundAmount as any,
      returnLines: dto.returnLines as any,
    });
  }

  @Get()
  @ApiOperation({ summary: '获取我的售后列表' })
  async findAll(@Req() req: any) {
    return this.afterSalesService.findAll({ customerId: req.user.id });
  }

  @Patch(':id/return-logistics')
  @ApiOperation({ summary: '填写退货物流（退货退款、退货中）' })
  async submitReturnLogistics(
    @Param('id') id: string,
    @Body() dto: UpdateReturnLogisticsDto,
    @Req() req: any,
  ) {
    return this.afterSalesService.updateReturnLogistics(
      id,
      req.user.id,
      dto.returnTrackingNo,
      dto.returnExpressId,
    );
  }
}

@ApiTags('管理端 - 售后管理')
@ApiBearerAuth()
@UseGuards(AdminAuthGuard)
@Controller('admin/after-sales')
export class AfterSalesAdminController {
  constructor(private readonly afterSalesService: AfterSalesService) {}

  @Get()
  @ApiOperation({ summary: '获取所有售后列表' })
  async findAll() {
    return this.afterSalesService.findAll({});
  }

  @Patch(':id/audit')
  @ApiOperation({ summary: '审核售后申请' })
  async audit(
    @Param('id') id: string,
    @Body('status') status: 'approved' | 'rejected',
    @Body('reason') reason?: string,
  ) {
    return this.afterSalesService.audit(id, status, reason);
  }

  @Patch(':id/confirm-return')
  @ApiOperation({
    summary: '确认收到退货并完成退款',
    description:
      '退货退款单处于「退货中」时调用：同一事务内按 return_lines 还库存，并按售后单 refundAmount 发起部分退款',
  })
  async confirmReturn(@Param('id') id: string) {
    return this.afterSalesService.confirmReturnReceived(id);
  }
}
