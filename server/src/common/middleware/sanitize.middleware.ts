import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class SanitizeMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    if (req.body) {
      req.body = this.sanitize(req.body);
    }
    next();
  }

  private sanitize(obj: any): any {
    if (typeof obj !== 'object' || obj === null) return obj;
    for (const key in obj) {
      if (typeof obj[key] === 'string') {
        // 基础防御：简单处理 XSS，生产环境建议使用 DOMPurify 或专门库
        obj[key] = obj[key].replace(/<script.*?>.*?<\/script>/gi, '');
      } else {
        this.sanitize(obj[key]);
      }
    }
    return obj;
  }
}
