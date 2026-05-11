import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { FastifyReply } from 'fastify';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<FastifyReply>();
    
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse = exception instanceof HttpException ? exception.getResponse() : null;
    
    let errorMessage = 'Internal Server Error';
    let errorCode = 'INTERNAL_SERVER_ERROR';

    if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
      errorMessage = (exceptionResponse as any).message || errorMessage;
      errorCode = (exceptionResponse as any).error || errorCode;
    } else if (typeof exceptionResponse === 'string') {
      errorMessage = exceptionResponse;
    } else if (exception instanceof Error) {
      errorMessage = exception.message;
    }

    // 严格对齐 Ant Design Pro 错误响应格式
    response.status(status).send({
      success: false,
      data: null,
      errorCode: errorCode,
      errorMessage: Array.isArray(errorMessage) ? errorMessage[0] : errorMessage,
      showType: 2, // 错误显示类型：1 silent; 2 message.warn; 4 notification; 9 page
    });
  }
}
