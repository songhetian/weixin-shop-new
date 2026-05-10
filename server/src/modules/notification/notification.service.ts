import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * 发送通知
   */
  async send(params: {
    type: string;
    templateId: string;
    targetType: 'all' | 'user' | 'role';
    targetId?: string;
    channel: 'app' | 'sms' | 'email' | 'wechat';
    data: any;
  }) {
    const template = await this.prisma.notificationTemplate.findUnique({
      where: { id: params.templateId },
    });

    if (!template || !template.isActive) {
      throw new Error('通知模板不可用');
    }

    // 1. 创建通知主记录
    const notification = await this.prisma.notification.create({
      data: {
        type: params.type,
        title: template.title,
        content: this.renderTemplate(template.content, params.data),
        targetType: params.targetType,
        targetId: params.targetId,
        channel: params.channel,
        templateId: params.templateId,
        data: params.data as any,
      },
    });

    // 2. 模拟发送逻辑 (实际中应接入第三方 SDK 或队列)
    this.logger.log(`Sending notification: ${notification.id} via ${params.channel}`);
    
    // 3. 记录日志
    await this.prisma.notificationLog.create({
      data: {
        notificationId: notification.id,
        recipientType: params.targetType === 'user' ? 'customer' : 'admin',
        recipientId: params.targetId || 'broadcast',
        channel: params.channel,
        status: 'success',
        sentAt: new Date(),
      },
    });

    return notification;
  }

  private renderTemplate(content: string, data: any): string {
    return content.replace(/\{\{(\w+)\}\}/g, (_, key) => data[key] || '');
  }

  async getLogs(params: { recipientType: 'customer' | 'admin'; recipientId: string; skip?: number; take?: number }) {
    return this.prisma.notificationLog.findMany({
      where: {
        recipientType: params.recipientType,
        recipientId: params.recipientId,
      },
      orderBy: { createdAt: 'desc' },
      skip: params.skip,
      take: params.take,
    });
  }

  async markAsRead(logId: string) {
    return this.prisma.notificationLog.update({
      where: { id: logId },
      data: { readAt: new Date() },
    });
  }
}
