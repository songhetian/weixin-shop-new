import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InventoryService } from './inventory.service';
import { StockAlertService } from './stock-alert.service';
import { AdminAuthGuard } from '../auth/guards/admin-auth.guard';
import { Log } from '../../common/decorators/log.decorator';

@ApiTags('管理端 - 库存管理')
@ApiBearerAuth()
@Controller('admin/inventory')
@UseGuards(AdminAuthGuard)
export class InventoryController {
  constructor(
    private readonly inventoryService: InventoryService,
    private readonly stockAlertService: StockAlertService,
  ) {}

  @Post('adjust')
  @Log({ module: '库存管理', action: '调整库存' })
  @ApiOperation({ summary: '调整库存（入库/出库/盘点）' })
  async adjust(
    @Body()
    data: {
      productId: string;
      skuId?: string;
      quantity: number;
      reason: string;
      remark?: string;
    },
    @Req() req: any,
  ) {
    return this.inventoryService.adjust({
      ...data,
      operatorId: req.user.id,
    });
  }

  @Get('logs')
  @ApiOperation({ summary: '查询库存日志' })
  async getLogs(
    @Query('productId') productId?: string,
    @Query('skuId') skuId?: string,
    @Query('type') type?: string,
    @Query('skip') skip?: number,
    @Query('take') take?: number,
  ) {
    return this.inventoryService.getLogs({
      productId,
      skuId,
      type,
      skip: skip ? +skip : 0,
      take: take ? +take : 10,
    });
  }

  @Get('alerts')
  @ApiOperation({ summary: '查询库存预警记录' })
  async getAlerts(
    @Query('status') status?: string,
    @Query('skip') skip?: number,
    @Query('take') take?: number,
  ) {
    return this.stockAlertService.getAlertHistory({
      status,
      skip: skip ? +skip : 0,
      take: take ? +take : 10,
    });
  }

  @Patch('alerts/:id')
  @Log({ module: '库存管理', action: '处理库存预警' })
  @ApiOperation({ summary: '处理库存预警' })
  async handleAlert(
    @Param('id') id: string,
    @Body() data: { status: 'handled' | 'ignored'; remark?: string },
    @Req() req: any,
  ) {
    return this.stockAlertService.handleAlert(
      id,
      req.user.id,
      data.status,
      data.remark,
    );
  }

  @Post('check-alerts')
  @Log({ module: '库存管理', action: '触发库存预警检查' })
  @ApiOperation({ summary: '手动触发库存预警检查' })
  async checkAlerts() {
    await this.stockAlertService.checkStockAlerts();
    return { message: 'Alert check triggered' };
  }

  @Get('audit/:productId')
  @Log({ module: '库存管理', action: '库存审计' })
  @ApiOperation({ summary: '库存自动化审计' })
  async audit(@Param('productId') productId: string) {
    return this.inventoryService.auditInventory(productId);
  }
}


