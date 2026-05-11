import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AddressService } from './address.service';
import { LogisticsService } from './logistics.service';
import { ExpressCompanyService, ShippingTemplateService } from './express.service';
import { CustomerAuthGuard } from '../auth/guards/customer-auth.guard';
import { AdminAuthGuard } from '../auth/guards/admin-auth.guard';
import { Prisma } from '@prisma/client';

@ApiTags('小程序端 - 物流与地址')
@ApiBearerAuth()
@UseGuards(CustomerAuthGuard)
@Controller('store/logistics')
export class LogisticsStoreController {
  constructor(
    private readonly addressService: AddressService,
    private readonly logisticsService: LogisticsService,
  ) {}

  @Post('addresses')
  @ApiOperation({ summary: '新增地址' })
  async createAddress(@Body() data: Prisma.AddressCreateWithoutCustomerInput, @Req() req: any) {
    return this.addressService.create(req.user.id, data);
  }

  @Get('addresses')
  @ApiOperation({ summary: '获取地址列表' })
  async findAllAddresses(@Req() req: any) {
    return this.addressService.findAll(req.user.id);
  }

  @Get('addresses/:id')
  @ApiOperation({ summary: '获取地址详情' })
  async findOneAddress(@Param('id') id: string, @Req() req: any) {
    return this.addressService.findOne(req.user.id, id);
  }

  @Patch('addresses/:id')
  @ApiOperation({ summary: '更新地址' })
  async updateAddress(
    @Param('id') id: string,
    @Body() data: Prisma.AddressUpdateInput,
    @Req() req: any,
  ) {
    return this.addressService.update(req.user.id, id, data);
  }

  @Delete('addresses/:id')
  @ApiOperation({ summary: '删除地址' })
  async removeAddress(@Param('id') id: string, @Req() req: any) {
    return this.addressService.remove(req.user.id, id);
  }

  @Patch('addresses/:id/default')
  @ApiOperation({ summary: '设为默认地址' })
  async setDefaultAddress(@Param('id') id: string, @Req() req: any) {
    return this.addressService.setDefault(req.user.id, id);
  }

  @Get('tracking/:orderId')
  @ApiOperation({ summary: '查询订单物流轨迹' })
  async getTracking(@Param('orderId') orderId: string) {
    return this.logisticsService.getTracking(orderId);
  }
}

@ApiTags('管理端 - 物流管理')
@ApiBearerAuth()
@UseGuards(AdminAuthGuard)
@Controller('admin/logistics')
export class LogisticsAdminController {
  constructor(
    private readonly expressCompanyService: ExpressCompanyService,
    private readonly shippingTemplateService: ShippingTemplateService,
    private readonly logisticsService: LogisticsService,
  ) {}

  @Post('express-companies')
  @ApiOperation({ summary: '新增快递公司' })
  async createExpress(@Body() data: Prisma.ExpressCompanyCreateInput) {
    return this.expressCompanyService.create(data);
  }

  @Get('express-companies')
  @ApiOperation({ summary: '获取快递公司列表' })
  async findAllExpress() {
    return this.expressCompanyService.findAll();
  }

  @Post('shipping-templates')
  @ApiOperation({ summary: '新增运费模板' })
  async createTemplate(@Body() data: Prisma.ShippingTemplateCreateInput) {
    return this.shippingTemplateService.create(data);
  }

  @Get('shipping-templates')
  @ApiOperation({ summary: '获取运费模板列表' })
  async findAllTemplates() {
    return this.shippingTemplateService.findAll();
  }

  @Post('shipments/:id/intercept')
  @ApiOperation({ summary: '物流拦截' })
  async intercept(@Param('id') id: string, @Body('reason') reason: string) {
    return this.logisticsService.intercept(id, reason);
  }
}
