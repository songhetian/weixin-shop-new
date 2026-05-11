import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  BadRequestException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { Reflector } from '@nestjs/core';
import { RedisService } from '../redis/redis.service';
import { IDEMPOTENT_KEY, IdempotentOptions } from '../decorators/idempotent.decorator';

@Injectable()
export class IdempotentInterceptor implements NestInterceptor {
  constructor(
    private reflector: Reflector,
    private redisService: RedisService,
  ) {}

  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>> {
    const options = this.reflector.get<IdempotentOptions>(
      IDEMPOTENT_KEY,
      context.getHandler(),
    );

    if (!options) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest();
    const key = this.getIdempotentKey(request, options);

    if (!key || String(key).trim() === '') {
      throw new BadRequestException(
        options.missingKeyMessage ||
          '请求头缺少 X-Idempotency-Key，请更新客户端后重试',
      );
    }

    const redisKey = `idempotent:${options.prefix || 'default'}:${key}`;
    const ttl = options.ttl || 60;

    // 使用 Redis SETNX 实现分布式锁/标识
    const result = await this.redisService.getClient().set(
      redisKey,
      '1',
      'EX',
      ttl,
      'NX',
    );

    if (!result) {
      throw new BadRequestException(options.message || '请勿重复提交操作');
    }

    return next.handle();
  }

  private getIdempotentKey(request: any, options: IdempotentOptions): string | null {
    const keyName = options.keyName || 'X-Idempotency-Key';
    const keyFrom = options.keyFrom || 'header';

    switch (keyFrom) {
      case 'header': {
        const raw = request.headers[keyName.toLowerCase()];
        if (raw == null) return null;
        return Array.isArray(raw) ? raw[0] ?? null : String(raw);
      }
      case 'body':
        return request.body[keyName];
      case 'query':
        return request.query[keyName];
      case 'params':
        return request.params[keyName];
      default:
        return null;
    }
  }
}
