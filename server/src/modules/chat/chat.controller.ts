import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { ChatConfigService } from './chat-config.service';
import { CustomerAuthGuard } from '../auth/guards/customer-auth.guard';
import { AdminAuthGuard } from '../auth/guards/admin-auth.guard';

@ApiTags('客服系统')
@ApiBearerAuth()
@Controller('chat')
export class ChatController {
  constructor(
    private readonly chatService: ChatService,
    private readonly chatConfigService: ChatConfigService,
  ) {}

  @Get('config')
  @ApiOperation({ summary: '获取客服配置' })
  async getConfigs() {
    return this.chatConfigService.getConfigs();
  }

  @Post('config')
  @UseGuards(AdminAuthGuard)
  @ApiOperation({ summary: '更新客服配置' })
  async updateConfig(@Body() data: { key: string; value: string }) {
    return this.chatConfigService.updateConfig(data.key, data.value);
  }

  @Post('session')
  @UseGuards(CustomerAuthGuard)
  @ApiOperation({ summary: '用户获取或创建会话' })
  async getOrCreateSession(@Req() req: any) {
    return this.chatService.getOrCreateSession(req.user.id);
  }

  @Get('messages/:sessionId')
  @ApiOperation({ summary: '获取消息历史' })
  async getMessages(
    @Param('sessionId') sessionId: string,
    @Query('skip') skip?: number,
    @Query('take') take?: number,
  ) {
    return this.chatService.getMessages(sessionId, skip ? +skip : 0, take ? +take : 20);
  }

  @Post('read/:sessionId')
  @ApiOperation({ summary: '标记消息为已读' })
  async markAsRead(@Param('sessionId') sessionId: string, @Req() req: any) {
    const senderType = req.user.type; // admin or customer
    return this.chatService.markAsRead(sessionId, senderType);
  }

  @Get('admin/sessions')
  @UseGuards(AdminAuthGuard)
  @ApiOperation({ summary: '管理员获取所有活动会话' })
  async getAdminSessions(@Req() req: any) {
    return this.chatService.getAdminSessions(req.user.id);
  }
}
