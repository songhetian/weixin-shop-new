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

  @Get('dashboard')
  @ApiOperation({ summary: '获取仪表盘概览数据' })
  async getDashboard() {
    return this.statisticsService.getDashboardOverview();
  }
}
