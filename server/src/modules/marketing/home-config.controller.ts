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
import { HomeConfigService } from './home-config.service';
import { AdminAuthGuard } from '../auth/guards/admin-auth.guard';
import { Prisma } from '@prisma/client';

@ApiTags('管理端 - 首页配置')
@ApiBearerAuth()
@Controller('admin/home-config')
@UseGuards(AdminAuthGuard)
export class HomeConfigAdminController {
  constructor(private readonly homeConfigService: HomeConfigService) {}

  @Post()
  @ApiOperation({ summary: '创建首页配置' })
  async create(@Body() data: Prisma.HomeConfigCreateInput) {
    return this.homeConfigService.create(data);
  }

  @Get()
  @ApiOperation({ summary: '获取首页配置列表' })
  async findAll(@Query('type') type?: string) {
    return this.homeConfigService.findAll(type);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新首页配置' })
  async update(@Param('id') id: string, @Body() data: Prisma.HomeConfigUpdateInput) {
    return this.homeConfigService.update(id, data);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除首页配置' })
  async remove(@Param('id') id: string) {
    return this.homeConfigService.remove(id);
  }

  @Patch('sort')
  @ApiOperation({ summary: '批量更新排序' })
  async updateSort(@Body() data: { id: string; sort: number }[]) {
    return this.homeConfigService.updateSort(data);
  }
}

@ApiTags('小程序端 - 首页配置')
@Controller('store/home-config')
export class HomeConfigStoreController {
  constructor(private readonly homeConfigService: HomeConfigService) {}

  @Get()
  @ApiOperation({ summary: '获取首页配置（公开）' })
  async findAll(@Query('type') type?: string) {
    // 逻辑：仅返回已启用的配置
    // 这里可以进一步过滤
    return this.homeConfigService.findAll(type);
  }
}
