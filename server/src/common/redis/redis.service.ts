import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: Redis;

  constructor(private configService: ConfigService) {}

  async onModuleInit() {
    try {
      this.client = new Redis({
        host: this.configService.get('REDIS_HOST', 'localhost'),
        port: this.configService.get('REDIS_PORT', 6379),
        password: this.configService.get('REDIS_PASSWORD') || undefined,
        db: this.configService.get('REDIS_DB', 0),
        enableReadyCheck: true,
        maxRetriesPerRequest: 3,
        lazyConnect: true,
      });

      // 监听连接事件
      this.client.on('connect', () => {
        this.logger.log('✅ Redis 连接成功');
      });

      this.client.on('error', (error) => {
        this.logger.error('❌ Redis 连接错误:', error);
      });

      this.client.on('close', () => {
        this.logger.warn('🔌 Redis 连接已关闭');
      });

      // 建立连接
      await this.client.connect();
    } catch (error) {
      this.logger.error('❌ Redis 初始化失败:', error);
      throw error;
    }
  }

  async onModuleDestroy() {
    try {
      if (this.client) {
        await this.client.quit();
        this.logger.log('🔌 Redis 连接已断开');
      }
    } catch (error) {
      this.logger.error('❌ Redis 断开连接失败:', error);
    }
  }

  /**
   * 获取 Redis 客户端实例
   */
  getClient(): Redis {
    return this.client;
  }

  /**
   * 设置键值对
   */
  async set(key: string, value: string | number | Buffer, ttl?: number): Promise<string> {
    if (ttl) {
      return this.client.setex(key, ttl, value);
    }
    return this.client.set(key, value);
  }

  /**
   * 设置键值对（带过期时间）
   */
  async setex(key: string, seconds: number, value: string | number | Buffer): Promise<string> {
    return this.client.setex(key, seconds, value);
  }

  /**
   * 获取值
   */
  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  /**
   * 删除键
   */
  async del(key: string): Promise<number> {
    return this.client.del(key);
  }

  /**
   * 批量删除键
   */
  async delMany(keys: string[]): Promise<number> {
    if (keys.length === 0) return 0;
    return this.client.del(...keys);
  }

  /**
   * 检查键是否存在
   */
  async exists(key: string): Promise<number> {
    return this.client.exists(key);
  }

  /**
   * 设置过期时间
   */
  async expire(key: string, seconds: number): Promise<number> {
    return this.client.expire(key, seconds);
  }

  /**
   * 获取剩余过期时间
   */
  async ttl(key: string): Promise<number> {
    return this.client.ttl(key);
  }

  /**
   * 自增
   */
  async incr(key: string): Promise<number> {
    return this.client.incr(key);
  }

  /**
   * 自增指定值
   */
  async incrby(key: string, increment: number): Promise<number> {
    return this.client.incrby(key, increment);
  }

  /**
   * 自减
   */
  async decr(key: string): Promise<number> {
    return this.client.decr(key);
  }

  /**
   * 自减指定值
   */
  async decrby(key: string, decrement: number): Promise<number> {
    return this.client.decrby(key, decrement);
  }

  /**
   * 哈希表操作 - 设置字段
   */
  async hset(key: string, field: string, value: string | number): Promise<number> {
    return this.client.hset(key, field, value);
  }

  /**
   * 哈希表操作 - 获取字段
   */
  async hget(key: string, field: string): Promise<string | null> {
    return this.client.hget(key, field);
  }

  /**
   * 哈希表操作 - 获取所有字段
   */
  async hgetall(key: string): Promise<Record<string, string>> {
    return this.client.hgetall(key);
  }

  /**
   * 哈希表操作 - 删除字段
   */
  async hdel(key: string, field: string): Promise<number> {
    return this.client.hdel(key, field);
  }

  /**
   * 列表操作 - 左推入
   */
  async lpush(key: string, ...values: (string | number | Buffer)[]): Promise<number> {
    return this.client.lpush(key, ...values);
  }

  /**
   * 列表操作 - 右推入
   */
  async rpush(key: string, ...values: (string | number | Buffer)[]): Promise<number> {
    return this.client.rpush(key, ...values);
  }

  /**
   * 列表操作 - 左弹出
   */
  async lpop(key: string): Promise<string | null> {
    return this.client.lpop(key);
  }

  /**
   * 列表操作 - 右弹出
   */
  async rpop(key: string): Promise<string | null> {
    return this.client.rpop(key);
  }

  /**
   * 列表操作 - 获取范围
   */
  async lrange(key: string, start: number, stop: number): Promise<string[]> {
    return this.client.lrange(key, start, stop);
  }

  /**
   * 集合操作 - 添加成员
   */
  async sadd(key: string, ...members: (string | number | Buffer)[]): Promise<number> {
    return this.client.sadd(key, ...members);
  }

  /**
   * 集合操作 - 获取所有成员
   */
  async smembers(key: string): Promise<string[]> {
    return this.client.smembers(key);
  }

  /**
   * 集合操作 - 删除成员
   */
  async srem(key: string, ...members: (string | number | Buffer)[]): Promise<number> {
    return this.client.srem(key, ...members);
  }

  /**
   * 有序集合操作 - 添加成员
   */
  async zadd(key: string, score: number, member: string | number | Buffer): Promise<number> {
    return this.client.zadd(key, score, member);
  }

  /**
   * 有序集合操作 - 获取范围
   */
  async zrange(key: string, start: number, stop: number): Promise<string[]> {
    return this.client.zrange(key, start, stop);
  }

  /**
   * 有序集合操作 - 删除成员
   */
  async zrem(key: string, ...members: (string | number | Buffer)[]): Promise<number> {
    return this.client.zrem(key, ...members);
  }

  /**
   * 模糊匹配键
   */
  async keys(pattern: string): Promise<string[]> {
    return this.client.keys(pattern);
  }

  /**
   * 清空当前数据库
   */
  async flushdb(): Promise<string> {
    return this.client.flushdb();
  }

  /**
   * 测试连接
   */
  async ping(): Promise<string> {
    return this.client.ping();
  }

  /**
   * 缓存 JSON 对象
   */
  async setJson(key: string, value: any, ttl?: number): Promise<string> {
    const jsonString = JSON.stringify(value);
    return this.set(key, jsonString, ttl);
  }

  /**
   * 获取 JSON 对象
   */
  async getJson<T = any>(key: string): Promise<T | null> {
    const jsonString = await this.get(key);
    if (!jsonString) return null;
    try {
      return JSON.parse(jsonString);
    } catch (error) {
      this.logger.error(`JSON 解析失败 - Key: ${key}, Error:`, error);
      return null;
    }
  }

  /**
   * 生成缓存键
   */
  generateKey(prefix: string, ...parts: (string | number)[]): string {
    return [prefix, ...parts].join(':');
  }
}