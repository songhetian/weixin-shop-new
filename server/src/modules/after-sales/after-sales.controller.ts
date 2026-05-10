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
import { CreateAfterSaleDto } from './dto/after-sale.dto';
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
      description: dto.description,
      images: dto.images as any,
      refundAmount: dto.refundAmount as any,
    });
  }

  @Get()
  @ApiOperation({ summary: '获取我的售后列表' })
  async findAll(@Req() req: any) {
    return this.afterSalesService.findAll({ customerId: req.user.id });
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
}
