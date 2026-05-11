import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { RedisService } from '../../common/redis/redis.service';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { ChatFilterService } from './chat-filter.service';

@Injectable()
export class ChatService {
  private readonly REDIS_CHAT_PREFIX = 'chat';

  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private filterService: ChatFilterService,
    @InjectQueue('chat') private chatQueue: Queue,
  ) {}

  /**
   * 发送消息 (优化：Redis 计数 + 异步入库)
   */
  async sendMessage(params: {
    sessionId: string;
    senderType: 'customer' | 'admin';
    senderId: string;
    type: 'text' | 'image' | 'product' | 'order';
    content: string;
    metadata?: any;
  }) {
    // 1. 敏感词过滤
    if (params.type === 'text') {
      if (this.filterService.containsSensitiveInfo(params.content)) {
        throw new BadRequestException('包含违规内容，禁止发送');
      }
      params.content = this.filterService.filter(params.content);
    }

    // 2. 幂等与计数逻辑
    if (params.senderType === 'customer') {
      const unreadKey = this.redis.generateKey(this.REDIS_CHAT_PREFIX, 'unread', params.sessionId);
      await this.redis.incr(unreadKey);
    }

    // 3. 将最后一条消息缓存到 Redis (用于快速获取会话列表)
    const sessionCacheKey = this.redis.generateKey(this.REDIS_CHAT_PREFIX, 'session', params.sessionId);
    await this.redis.setJson(sessionCacheKey, {
      lastMessage: params.type === 'text' ? params.content : `[${params.type}]`,
      updatedAt: new Date(),
    }, 86400); // 缓存 24 小时

    // 4. 将持久化任务推入消息队列 (Write-Behind)
    await this.chatQueue.add('persist-message', params, {
      removeOnComplete: true,
      attempts: 3,
      backoff: { type: 'exponential', delay: 1000 },
    });

    // 返回临时消息对象，用于即时展示
    return {
      id: `temp_${Date.now()}`,
      ...params,
      isRead: false,
      createdAt: new Date(),
    };
  }

  /**
   * 获取或创建会话
   */
  async getOrCreateSession(customerId: string, adminId?: string) {
    let session = await this.prisma.chatSession.findFirst({
      where: {
        customerId,
        adminId: adminId || null,
      },
    });

    if (!session) {
      session = await this.prisma.chatSession.create({
        data: {
          customerId,
          adminId: adminId || null,
        },
      });
    }

    return session;
  }

  /**
   * 发送消息 (优化：Redis 计数 + 异步入库)
   */
  async sendMessage(params: {
    sessionId: string;
    senderType: 'customer' | 'admin';
    senderId: string;
    type: 'text' | 'image' | 'product' | 'order';
    content: string;
    metadata?: any;
  }) {
    const { sessionId, senderType, senderId, type, content, metadata } = params;

    // 1. 在 Redis 中增加未读计数 (如果发送者不是管理员，则增加管理员的未读数)
    if (senderType === 'customer') {
      const unreadKey = this.redis.generateKey(this.REDIS_CHAT_PREFIX, 'unread', sessionId);
      await this.redis.incr(unreadKey);
    }

    // 2. 将最后一条消息缓存到 Redis (用于快速获取会话列表)
    const sessionCacheKey = this.redis.generateKey(this.REDIS_CHAT_PREFIX, 'session', sessionId);
    await this.redis.setJson(sessionCacheKey, {
      lastMessage: type === 'text' ? content : `[${type}]`,
      updatedAt: new Date(),
    }, 86400); // 缓存 24 小时

    // 3. 将持久化任务推入消息队列 (Write-Behind)
    await this.chatQueue.add('persist-message', params, {
      removeOnComplete: true,
      attempts: 3,
      backoff: { type: 'exponential', delay: 1000 },
    });

    // 返回临时消息对象，用于即时展示
    return {
      id: `temp_${Date.now()}`,
      ...params,
      isRead: false,
      createdAt: new Date(),
    };
  }

  /**
   * 获取会话消息历史
   */
  async getMessages(sessionId: string, skip = 0, take = 20) {
    // 优先从 Redis 获取（可选，此处暂维持数据库查询保证数据完整性）
    return this.prisma.chatMessage.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });
  }

  /**
   * 获取管理员的所有活动会话 (优化：合并 Redis 未读数)
   */
  async getAdminSessions(adminId: string) {
    const sessions = await this.prisma.chatSession.findMany({
      where: {
        OR: [{ adminId }, { adminId: null }],
        status: 'active',
      },
      include: {
        customer: { select: { name: true, avatar: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });

    // 从 Redis 填充实时未读数
    const enhancedSessions = await Promise.all(
      sessions.map(async (s) => {
        const unreadKey = this.redis.generateKey(this.REDIS_CHAT_PREFIX, 'unread', s.id);
        const unreadCount = await this.redis.get(unreadKey);
        return {
          ...s,
          unreadCount: unreadCount ? parseInt(unreadCount, 10) : 0,
        };
      }),
    );

    return enhancedSessions;
  }

  /**
   * 标记消息为已读 (优化：清除 Redis 计数)
   */
  async markAsRead(sessionId: string, senderType: 'customer' | 'admin') {
    if (senderType === 'admin') {
      const unreadKey = this.redis.generateKey(this.REDIS_CHAT_PREFIX, 'unread', sessionId);
      await this.redis.del(unreadKey);
    }

    // 异步更新数据库状态
    await this.prisma.chatSession.update({
      where: { id: sessionId },
      data: { unreadCount: 0 },
    });

    return this.prisma.chatMessage.updateMany({
      where: {
        sessionId,
        senderType: senderType === 'admin' ? 'customer' : 'admin',
        isRead: false,
      },
      data: { isRead: true },
    });
  }
}
