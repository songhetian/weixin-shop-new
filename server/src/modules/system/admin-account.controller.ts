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
import { AdminService } from './admin.service';
import { AdminAuthGuard } from '../auth/guards/admin-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';

@ApiTags('系统管理 - 账号管理')
@ApiBearerAuth()
@UseGuards(AdminAuthGuard, RolesGuard)
@Controller('admin/accounts')
export class AdminAccountController {
  constructor(private readonly adminService: AdminService) {}

  @Get()
  @Permissions('account:manage')
  @ApiOperation({ summary: '获取管理员列表' })
  async findAll(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('keyword') keyword?: string,
  ) {
    return this.adminService.findAll({
      skip: page ? (page - 1) * (pageSize || 10) : 0,
      take: pageSize ? +pageSize : 10,
      keyword,
    });
  }

  @Post()
  @Permissions('account:manage')
  @ApiOperation({ summary: '创建管理员账号' })
  async create(@Body() data: any) {
    return this.adminService.create(data);
  }

  @Patch(':id')
  @Permissions('account:manage')
  @ApiOperation({ summary: '更新管理员账号' })
  async update(@Param('id') id: string, @Body() data: any) {
    return this.adminService.update(id, data);
  }

  @Delete(':id')
  @Permissions('account:manage')
  @ApiOperation({ summary: '删除管理员账号' })
  async remove(@Param('id') id: string) {
    return this.adminService.remove(id);
  }
}
