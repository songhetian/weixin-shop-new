import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OperationLogService } from './operation-log.service';
import { AdminAuthGuard } from '../auth/guards/admin-auth.guard';

@ApiTags('管理端 - 系统日志')
@ApiBearerAuth()
@UseGuards(AdminAuthGuard)
@Controller('admin/system/logs')
export class OperationLogController {
  constructor(private readonly logService: OperationLogService) {}

  @Get()
  @ApiOperation({ summary: '获取操作日志列表' })
  async findAll(
    @Query('skip') skip?: number,
    @Query('take') take?: number,
    @Query('adminId') adminId?: string,
  ) {
    return this.logService.findAll({
      skip: skip ? +skip : 0,
      take: take ? +take : 20,
      adminId,
    });
  }
}
