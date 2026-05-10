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
}
