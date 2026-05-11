import { SetMetadata } from '@nestjs/common';

export const LOG_METADATA = 'log_metadata';

export interface LogOptions {
  module: string;
  action: string;
  content?: string;
}

/**
 * 操作日志装饰器
 * @param options 日志配置
 */
export const Log = (options: LogOptions) => SetMetadata(LOG_METADATA, options);
