import { Controller, Get, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CustomerService } from './customer.service';
import { AdminAuthGuard } from '../auth/guards/admin-auth.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';

@ApiTags('管理端 - 用户管理')
@ApiBearerAuth()
@UseGuards(AdminAuthGuard)
@Controller('admin/customers')
export class CustomerAdminController {
  constructor(private readonly customerService: CustomerService) {}

  @Get()
  @Permissions('customer:view')
  @ApiOperation({ summary: '获取用户列表' })
  async findAll(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('keyword') keyword?: string,
    @Query('isInternal') isInternal?: boolean,
  ) {
    return this.customerService.findAll({
      skip: page ? (page - 1) * (pageSize || 10) : 0,
      take: pageSize ? +pageSize : 10,
      keyword,
      isInternal,
    });
  }

  @Patch(':id/internal')
  @Permissions('customer:manage')
  @ApiOperation({ summary: '设置内部员工状态' })
  async setInternalStatus(@Param('id') id: string, @Body('isInternal') isInternal: boolean) {
    return this.customerService.updateInternalStatus(id, isInternal);
  }
}
