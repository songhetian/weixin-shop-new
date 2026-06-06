import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AppService } from './app.service';

@ApiTags('系统健康检查')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({ summary: '系统状态检查' })
  @ApiResponse({
    status: 200,
    description: '系统运行正常',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: '微信小程序商城系统运行正常' },
        timestamp: { type: 'string', example: '2024-01-01T00:00:00.000Z' },
        version: { type: 'string', example: '1.0.0' },
        environment: { type: 'string', example: 'development' },
      },
    },
  })
  getSystemStatus() {
    return this.appService.getHealth();
  }
}