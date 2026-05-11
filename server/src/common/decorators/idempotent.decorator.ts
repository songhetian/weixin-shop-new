import { SetMetadata } from '@nestjs/common';

export const IDEMPOTENT_KEY = 'idempotent_metadata';

export interface IdempotentOptions {
  /**
   * 唯一标识前缀，默认为 'idempotent'
   */
  prefix?: string;
  /**
   * 过期时间（秒），默认为 60
   */
  ttl?: number;
  /**
   * 错误消息（重复提交 / Redis 已存在键时）
   */
  message?: string;
  /**
   * 未携带幂等键时的提示（默认由拦截器生成）
   */
  missingKeyMessage?: string;
  /**
   * 从何处获取唯一 Key (header, body, query, params)
   * 默认为 'header' 下的 'X-Idempotency-Key'
   */
  keyFrom?: 'header' | 'body' | 'query' | 'params';
  keyName?: string;
}

/**
 * 幂等性校验装饰器
 */
export const Idempotent = (options: IdempotentOptions = {}) =>
  SetMetadata(IDEMPOTENT_KEY, options);
