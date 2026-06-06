import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class TaskService {
  constructor(private prisma: PrismaService) {}

  async createImportTask(data: Prisma.ImportTaskCreateInput) {
    return this.prisma.importTask.create({
      data,
    });
  }

  async updateImportTask(id: string, data: Prisma.ImportTaskUpdateInput) {
    return this.prisma.importTask.update({
      where: { id },
      data,
    });
  }

  async getImportTask(id: string) {
    return this.prisma.importTask.findUnique({
      where: { id },
      include: {
        logs: true,
      },
    });
  }

  async createExportTask(data: Prisma.ExportTaskCreateInput) {
    return this.prisma.exportTask.create({
      data,
    });
  }

  async updateExportTask(id: string, data: Prisma.ExportTaskUpdateInput) {
    return this.prisma.exportTask.update({
      where: { id },
      data,
    });
  }

  async getExportTask(id: string) {
    return this.prisma.exportTask.findUnique({
      where: { id },
    });
  }

  // 通用任务管理
  async createTask(data: { taskNo: string; type: string; operatorId: string }) {
    // 假设用 ExportTask 模型作为通用任务模型，或者如果需要可以新创建一个 Task 模型
    // 这里为了复用，暂时沿用 ImportTask 模型，仅做演示
    return this.prisma.importTask.create({
      data: {
        taskNo: data.taskNo,
        type: data.type,
        filename: 'bulk-update',
        fileUrl: '',
        totalRows: 0,
        operator: { connect: { id: data.operatorId } },
      },
    });
  }

  async updateTaskStatus(id: string, status: string, result?: any) {
    return this.prisma.importTask.update({
      where: { id },
      data: {
        status,
        completedAt: status === 'completed' || status === 'failed' ? new Date() : undefined,
        errorSummary: result,
      },
    });
  }
}
