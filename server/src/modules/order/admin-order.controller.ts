import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Patch,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OrderService } from './order.service';
import { ShipOrderDto } from './dto/order.dto';
import { AdminAuthGuard } from '../auth/guards/admin-auth.guard';

@ApiTags('管理端 - 订单管理')
@ApiBearerAuth()
@Controller('admin/orders')
@UseGuards(AdminAuthGuard)
export class AdminOrderController {
  constructor(private readonly orderService: OrderService) {}

  @Get()
  @ApiOperation({ summary: '获取所有订单列表' })
  async findAll(
    @Query('customerId') customerId?: string,
    @Query('status') status?: string,
    @Query('skip') skip?: number,
    @Query('take') take?: number,
  ) {
    return this.orderService.findAll({
      customerId,
      status,
      skip: skip ? +skip : 0,
      take: take ? +take : 10,
    });
  }

  @Get(':id')
  @Permissions('order:view')
  @ApiOperation({ summary: '获取订单详情' })
  async findOne(@Param('id') id: string) {
    return this.orderService.findOne(id);
  }

  @Patch(':id/ship')
  @Permissions('order:ship')
  @ApiOperation({ summary: '订单发货' })
  async ship(@Param('id') id: string, @Body() dto: ShipOrderDto) {
    return this.orderService.ship(id, dto);
  }

  @Patch(':id/cancel')
  @Permissions('order:update')
  @ApiOperation({ summary: '取消订单（后台）' })
  async cancel(@Param('id') id: string, @Body('reason') reason: string) {
    return this.orderService.cancel(id, reason);
  }
}
eason') reason: string) {
    return this.orderService.cancel(id, reason);
  }
}
