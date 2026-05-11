import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { StatisticsService } from './statistics.service';
import { AdminAuthGuard } from '../auth/guards/admin-auth.guard';

@ApiTags('管理端 - 数据统计')
@ApiBearerAuth()
@UseGuards(AdminAuthGuard)
@Controller('admin/statistics')
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Get('overview')
  @ApiOperation({ summary: '获取仪表盘概览数据' })
  async getOverview() {
    return this.statisticsService.getDashboardOverview();
  }

  @Get('dashboard')
  @ApiOperation({ summary: '获取仪表盘概览数据 (兼容旧接口)' })
  async getDashboard() {
    return this.statisticsService.getDashboardOverview();
  }

  @Get('sales-trend')
  @ApiOperation({ summary: '获取最近 30 天销售趋势' })
  async getSalesTrend() {
    return this.statisticsService.getSalesTrend();
  }

  @Get('category-dist')
  @ApiOperation({ summary: '获取品类销量分布' })
  async getCategoryDistribution() {
    return this.statisticsService.getCategoryDistribution();
  }

  @Get('top-products')
  @ApiOperation({ summary: '获取热销商品排行' })
  async getTopProducts() {
    return this.statisticsService.getTopProducts();
  }

  @Get('order-status-dist')
  @ApiOperation({ summary: '获取订单状态分布' })
  async getOrderStatusDistribution() {
    return this.statisticsService.getOrderStatusDistribution();
  }
}
