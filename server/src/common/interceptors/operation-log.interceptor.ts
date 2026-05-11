import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Reflector } from '@nestjs/core';
import { LOG_METADATA, LogOptions } from '../decorators/log.decorator';
import { OperationLogService } from '../../modules/system-log/operation-log.service';

@Injectable()
export class OperationLogInterceptor implements NestInterceptor {
  private readonly logger = new Logger(OperationLogInterceptor.name);

  constructor(
    private reflector: Reflector,
    private logService: OperationLogService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const logOptions = this.reflector.get<LogOptions>(
      LOG_METADATA,
      context.getHandler(),
    );

    if (!logOptions) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest();
    const { user, ip, body, query, params } = request;

    // 只有管理员的操作才记录日志
    if (!user || user.type !== 'admin') {
      return next.handle();
    }

    return next.handle().pipe(
      tap(async () => {
        try {
          const content = logOptions.content || this.generateContent(request, logOptions);
          
          await this.logService.create({
            adminId: user.sub, // 假设 JWT payload 中 sub 是管理员 ID
            module: logOptions.module,
            action: logOptions.action,
            content: content,
            ip: ip || '0.0.0.0',
          });
        } catch (error) {
          this.logger.warn(`记录操作日志失败: ${error.message}`);
        }
      }),
    );
  }

  private generateContent(request: any, options: LogOptions): string {
    const { method, body, query, params } = request;
    return `${options.action}操作: [${method}] ${JSON.stringify({
      body: Object.keys(body).length > 0 ? body : undefined,
      query: Object.keys(query).length > 0 ? query : undefined,
      params: Object.keys(params).length > 0 ? params : undefined,
    })}`;
  }
}
