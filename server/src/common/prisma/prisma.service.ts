import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor(private configService: ConfigService) {
    super({
      datasources: {
        db: {
          url: configService.get('DATABASE_URL'),
        },
      },
      log: process.env.NODE_ENV === 'development' 
        ? ['query', 'info', 'warn', 'error']
        : ['error'],
    });
  }

  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log('✅ 数据库连接成功');
    } catch (error) {
      this.logger.error('❌ 数据库连接失败:', error);
      throw error;
    }
  }

  async onModuleDestroy() {
    try {
      await this.$disconnect();
      this.logger.log('🔌 数据库连接已断开');
    } catch (error) {
      this.logger.error('❌ 数据库断开连接失败:', error);
    }
  }

  /**
   * 软删除辅助方法
   */
  async softDelete(model: string, where: any) {
    return this[model].update({
      where,
      data: {
        deletedAt: new Date(),
      },
    });
  }

  /**
   * 批量软删除
   */
  async softDeleteMany(model: string, where: any) {
    return this[model].updateMany({
      where,
      data: {
        deletedAt: new Date(),
      },
    });
  }

  /**
   * 恢复软删除
   */
  async restore(model: string, where: any) {
    return this[model].update({
      where,
      data: {
        deletedAt: null,
      },
    });
  }

  /**
   * 查询未删除的记录
   */
  async findManyNotDeleted(model: string, args: any = {}) {
    return this[model].findMany({
      ...args,
      where: {
        ...args.where,
        deletedAt: null,
      },
    });
  }

  /**
   * 查询单个未删除的记录
   */
  async findUniqueNotDeleted(model: string, args: any) {
    return this[model].findUnique({
      ...args,
      where: {
        ...args.where,
        deletedAt: null,
      },
    });
  }

  /**
   * 统计未删除的记录数
   */
  async countNotDeleted(model: string, where: any = {}) {
    return this[model].count({
      where: {
        ...where,
        deletedAt: null,
      },
    });
  }
}