import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Response<T> {
  success: boolean;
  data: T;
  total?: number;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, Response<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<Response<T>> {
    return next.handle().pipe(
      map((data) => {
        // 如果返回的数据已经包含了 data 和 total (分页场景)
        if (data && typeof data === 'object' && 'data' in data && 'total' in data) {
          return {
            success: true,
            ...data,
          };
        }
        // 普通响应
        return {
          success: true,
          data: data === undefined ? null : data,
        };
      }),
    );
  }
}
