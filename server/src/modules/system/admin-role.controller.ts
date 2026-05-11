import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RoleService } from './role.service';
import { AdminAuthGuard } from '../auth/guards/admin-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';

@ApiTags('系统管理 - 角色管理')
@ApiBearerAuth()
@UseGuards(AdminAuthGuard, RolesGuard)
@Controller('admin/roles')
export class AdminRoleController {
  constructor(private readonly roleService: RoleService) {}

  @Get()
  @Permissions('role:manage')
  @ApiOperation({ summary: '获取角色列表' })
  async findAll() {
    return this.roleService.findAll();
  }

  @Get(':id')
  @Permissions('role:manage')
  @ApiOperation({ summary: '获取角色详情' })
  async findOne(@Param('id') id: string) {
    return this.roleService.findOne(id);
  }

  @Post()
  @Permissions('role:manage')
  @ApiOperation({ summary: '创建角色' })
  async create(@Body() data: any) {
    return this.roleService.create(data);
  }

  @Patch(':id')
  @Permissions('role:manage')
  @ApiOperation({ summary: '更新角色' })
  async update(@Param('id') id: string, @Body() data: any) {
    return this.roleService.update(id, data);
  }

  @Delete(':id')
  @Permissions('role:manage')
  @ApiOperation({ summary: '删除角色' })
  async remove(@Param('id') id: string) {
    return this.roleService.remove(id);
  }
}
