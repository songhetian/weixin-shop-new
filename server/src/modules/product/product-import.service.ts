import { Injectable } from '@nestjs/common';
import { ProductService } from './product.service';
import { TaskService } from '../task/task.service';

@Injectable()
export class ProductImportService {
  constructor(
    private productService: ProductService,
    private taskService: TaskService,
  ) {}

  async importProducts(taskId: string, fileUrl: string, adminId: string) {
    // In a real scenario, this would be an async process (e.g., Bull worker)
    // Here we simulate it
    await this.taskService.updateImportTask(taskId, {
      status: 'processing',
      startedAt: new Date(),
    });

    try {
      // 1. Download and parse file (Mocked)
      // 2. Iterate through rows and create products
      
      // Simulation:
      const totalRows = 10;
      await this.taskService.updateImportTask(taskId, { totalRows });

      for (let i = 0; i < totalRows; i++) {
        // Mock processing
        await new Promise((resolve) => setTimeout(resolve, 100));
        
        // Update progress
        await this.taskService.updateImportTask(taskId, {
          progress: Math.round(((i + 1) / totalRows) * 100),
          successRows: i + 1,
        });
      }

      await this.taskService.updateImportTask(taskId, {
        status: 'completed',
        completedAt: new Date(),
      });
    } catch (error) {
      await this.taskService.updateImportTask(taskId, {
        status: 'failed',
        errorSummary: { message: error.message },
      });
    }
  }
}
