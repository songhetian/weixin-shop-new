import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ProductImportService } from './product-import.service';
import { ProductExportService } from './product-export.service';
import { ProductService } from './product.service';
import { TaskService } from '../task/task.service';
import { AdminAuthGuard } from '../auth/guards/admin-auth.guard';

@ApiTags('管理端 - 商品导入导出')
@ApiBearerAuth()
@Controller('admin/products/batch')
@UseGuards(AdminAuthGuard)
export class ProductBatchController {
  constructor(
    private readonly productImportService: ProductImportService,
    private readonly productExportService: ProductExportService,
    private readonly productService: ProductService,
    private readonly taskService: TaskService,
  ) {}

  @Post('import')
  @ApiOperation({ summary: '启动商品导入任务' })
  async startImport(@Body() data: { fileUrl: string }, @Req() req: any) {
    const adminId = req.user.id;
    const task = await this.taskService.createImportTask({
      taskNo: `IMP-PROD-${Date.now()}`,
      type: 'product',
      filename: data.fileUrl.split('/').pop() || 'import.xlsx',
      fileUrl: data.fileUrl,
      totalRows: 0,
      operator: { connect: { id: adminId } },
    });

    // Start async process
    this.productImportService.importProducts(task.id, data.fileUrl, adminId);

    return task;
  }

  @Get('import/:id')
  @ApiOperation({ summary: '查询导入任务状态' })
  async getImportStatus(@Param('id') id: string) {
    return this.taskService.getImportTask(id);
  }

  @Post('export')
  @ApiOperation({ summary: '启动商品导出任务' })
  async startExport(@Body() data: { filters: any }, @Req() req: any) {
    const adminId = req.user.id;
    const task = await this.taskService.createExportTask({
      taskNo: `EXP-PROD-${Date.now()}`,
      type: 'product',
      filters: data.filters,
      operator: { connect: { id: adminId } },
    });

    // Start async process
    this.productExportService.exportProducts(task.id, data.filters, adminId);

    return task;
  }

  @Get('export/:id')
  @ApiOperation({ summary: '查询导出任务状态' })
  async getExportStatus(@Param('id') id: string) {
    return this.taskService.getExportTask(id);
  }

  @Post('bulk-status/async')
  @ApiOperation({ summary: '启动批量更新状态异步任务' })
  async startBulkStatusUpdate(@Body() data: { ids: string[]; status: 'active' | 'inactive' }, @Req() req: any) {
    const adminId = req.user.id;
    const task = await this.taskService.createTask({
      taskNo: `BULK-STATUS-${Date.now()}`,
      type: 'product_bulk_update',
      operatorId: adminId,
    });

    // 启动异步逻辑
    this.productService.bulkUpdateStatusAsync(task.id, data);

    return task;
  }
}
