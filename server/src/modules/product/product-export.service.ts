import { Injectable } from '@nestjs/common';
import { ProductService } from './product.service';
import { TaskService } from '../task/task.service';

@Injectable()
export class ProductExportService {
  constructor(
    private productService: ProductService,
    private taskService: TaskService,
  ) {}

  async exportProducts(taskId: string, filters: any, adminId: string) {
    await this.taskService.updateExportTask(taskId, {
      status: 'processing',
      startedAt: new Date(),
    });

    try {
      // 1. Fetch products based on filters
      const products = await this.productService.findAll({
        where: filters,
        isAdmin: true,
      });

      await this.taskService.updateExportTask(taskId, {
        totalRows: products.length,
      });

      // 2. Generate Excel/CSV (Mocked)
      // Simulation:
      for (let i = 0; i < 5; i++) {
        await new Promise((resolve) => setTimeout(resolve, 100));
        await this.taskService.updateExportTask(taskId, {
          progress: Math.round(((i + 1) / 5) * 100),
        });
      }

      await this.taskService.updateExportTask(taskId, {
        status: 'completed',
        completedAt: new Date(),
        fileUrl: `http://test.com/exports/products-${Date.now()}.xlsx`,
        expiredAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      });
    } catch (error) {
      await this.taskService.updateExportTask(taskId, {
        status: 'failed',
        errorMessage: error.message,
      });
    }
  }
}
