import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  Patch,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/order.dto';
import { CustomerAuthGuard } from '../auth/guards/customer-auth.guard';
import { Idempotent } from '../../common/decorators/idempotent.decorator';

@ApiTags('小程序端 - 订单')
@ApiBearerAuth()
@Controller('store/orders')
@UseGuards(CustomerAuthGuard)
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  @Idempotent({
    prefix: 'store-order-create',
    ttl: 180,
    message: '订单正在创建或已创建，请勿重复提交',
    missingKeyMessage: '创建订单需携带幂等请求头 X-Idempotency-Key',
  })
  @ApiOperation({ summary: '创建订单' })
  async create(@Body() dto: CreateOrderDto, @Req() req: any) {
    return this.orderService.create(req.user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: '获取我的订单列表' })
  async findAll(
    @Req() req: any,
    @Query('status') status?: string,
    @Query('skip') skip?: number,
    @Query('take') take?: number,
  ) {
    return this.orderService.findAll({
      customerId: req.user.id,
      status,
      skip: skip ? +skip : 0,
      take: take ? +take : 10,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: '获取订单详情' })
  async findOne(@Param('id') id: string) {
    return this.orderService.findOne(id);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: '取消订单' })
  async cancel(
    @Param('id') id: string,
    @Body('reason') reason: string,
    @Req() req: any,
  ) {
    // 权限检查：只能取消自己的订单
    const order = await this.orderService.findOne(id);
    if (!order || order.customerId !== req.user.id) {
      throw new BadRequestException('订单不存在或无权操作此订单');
    }
    return this.orderService.cancel(id, reason);
  }

  @Patch(':id/complete')
  @ApiOperation({ summary: '确认收货' })
  async complete(@Param('id') id: string, @Req() req: any) {
    const order = await this.orderService.findOne(id);
    if (!order || order.customerId !== req.user.id) {
      throw new BadRequestException('订单不存在或无权操作此订单');
    }
    return this.orderService.complete(id);
  }
}
