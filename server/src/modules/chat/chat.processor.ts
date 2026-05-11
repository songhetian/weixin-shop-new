import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from '../../common/prisma/prisma.service';
import { Logger } from '@nestjs/common';

@Processor('chat')
export class ChatProcessor extends WorkerHost {
  private readonly logger = new Logger(ChatProcessor.name);

  constructor(private prisma: PrismaService) {
    super();
  }

  async process(job: Job<any, any, string>): Promise<any> {
    const { sessionId, senderType, senderId, type, content, metadata } = job.data;

    try {
      await this.prisma.$transaction(async (tx) => {
        // 1. 持久化消息到数据库
        await tx.chatMessage.create({
          data: {
            sessionId,
            senderType,
            senderId,
            type,
            content,
            metadata: metadata || undefined,
          },
        });

        // 2. 更新会话元数据（数据库作为最终一致性的保障）
        await tx.chatSession.update({
          where: { id: sessionId },
          data: {
            lastMessage: type === 'text' ? content : `[${type}]`,
            updatedAt: new Date(),
          },
        });
      });
    } catch (error) {
      this.logger.error(`异步持久化聊天消息失败 - JobID: ${job.id}, Error: ${error.message}`);
      throw error;
    }
  }
}
