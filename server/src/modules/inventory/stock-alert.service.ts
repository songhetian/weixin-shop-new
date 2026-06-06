import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AliyunSmsService } from '../../common/sms/aliyun-sms.service';

@Injectable()
export class StockAlertService {
  private readonly logger = new Logger(StockAlertService.name);

  constructor(
    private prisma: PrismaService,
    private aliyunSmsService: AliyunSmsService,
  ) {}

  /**
   * 检查库存预警
   * 这个方法可以由定时任务（Cron）调用
   */
  async checkStockAlerts() {
    this.logger.log('Checking stock alerts...');

    // 1. 检查商品级别的库存预警
    const productsUnderAlert = await this.prisma.product.findMany({
      where: {
        stock: {
          lte: this.prisma.product.fields.stockAlert,
        },
        status: 'active',
        deletedAt: null,
      },
    });

    for (const product of productsUnderAlert) {
      await this.createAlertRecord({
        productId: product.id,
        alertType: product.stock === 0 ? 'out_of_stock' : 'low_stock',
        currentStock: product.stock,
        alertThreshold: product.stockAlert,
      });
    }

    // 2. 检查 SKU 级别的库存预警（SKU 没有独立的阈值，暂时使用商品的阈值或固定值）
    const skusUnderAlert = await this.prisma.productSku.findMany({
      where: {
        stock: {
          lte: 5, // 假设 SKU 预警值为 5
        },
        product: {
          status: 'active',
          deletedAt: null,
        },
      },
    });

    for (const sku of skusUnderAlert) {
      await this.createAlertRecord({
        productId: sku.productId,
        skuId: sku.id,
        alertType: sku.stock === 0 ? 'out_of_stock' : 'low_stock',
        currentStock: sku.stock,
        alertThreshold: 5,
      });
    }

    this.logger.log(`Stock alert check completed. Found ${productsUnderAlert.length + skusUnderAlert.length} alerts.`);
  }

  private async createAlertRecord(params: {
    productId: string;
    skuId?: string;
    alertType: 'low_stock' | 'out_of_stock';
    currentStock: number;
    alertThreshold: number;
  }) {
    // 检查是否已经存在未处理的相同预警
    const existingAlert = await this.prisma.stockAlertHistory.findFirst({
      where: {
        productId: params.productId,
        skuId: params.skuId,
        status: 'pending',
      },
    });

    if (existingAlert) {
      // 如果已存在且库存没变化，不重复记录。如果库存有变化，可以更新或者新建。
      if (existingAlert.currentStock === params.currentStock) {
        return;
      }
    }

    await this.prisma.stockAlertHistory.create({
      data: {
        ...params,
        status: 'pending',
      },
    });

    // 发送短信通知管理员
    const adminPhone = process.env.ADMIN_ALERT_PHONE;
    if (adminPhone) {
        await this.aliyunSmsService.sendSms(adminPhone, process.env.ALIYUN_SMS_ALERT_TEMPLATE_CODE || '', {
            type: params.alertType,
            stock: params.currentStock.toString(),
        });
    }
  }

  async getAlertHistory(params: {
    status?: string;
    skip?: number;
    take?: number;
  }) {
    return this.prisma.stockAlertHistory.findMany({
      where: {
        status: params.status as any,
      },
      orderBy: { createdAt: 'desc' },
      skip: params.skip,
      take: params.take,
      include: {
        product: { select: { name: true } },
        sku: { select: { name: true } },
        handler: { select: { name: true } },
      },
    });
  }

  async handleAlert(id: string, adminId: string, status: 'handled' | 'ignored', remark?: string) {
    return this.prisma.stockAlertHistory.update({
      where: { id },
      data: {
        status,
        handledBy: adminId,
        handledAt: new Date(),
        remark,
      },
    });
  }
}
