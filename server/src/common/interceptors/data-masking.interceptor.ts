import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class DataMaskingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((data) => {
        return this.maskSensitiveData(data);
      }),
    );
  }

  private maskSensitiveData(data: any): any {
    if (!data) return data;

    if (Array.isArray(data)) {
      return data.map((item) => this.maskSensitiveData(item));
    }

    if (typeof data === 'object') {
      for (const key in data) {
        if (key === 'phone' && typeof data[key] === 'string') {
          // 将手机号中间四位替换为 ****
          data[key] = data[key].replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
        } else {
          data[key] = this.maskSensitiveData(data[key]);
        }
      }
    }

    return data;
  }
}
