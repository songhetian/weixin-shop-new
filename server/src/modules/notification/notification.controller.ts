import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationService } from './notification.service';
import { SendNotificationDto } from './dto/notification.dto';
import { AdminAuthGuard } from '../auth/guards/admin-auth.guard';
import { CustomerAuthGuard } from '../auth/guards/customer-auth.guard';

@ApiTags('管理端 - 通知管理')
@ApiBearerAuth()
@UseGuards(AdminAuthGuard)
@Controller('admin/notifications')
export class NotificationAdminController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post('send')
  @ApiOperation({ summary: '手动发送通知' })
  async send(@Body() dto: SendNotificationDto) {
    return this.notificationService.send(dto);
  }
}

@ApiTags('通用 - 通知中心')
@ApiBearerAuth()
@Controller('notifications')
export class NotificationCommonController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get('logs')
  @UseGuards(CustomerAuthGuard) // 简化处理，实际需要根据用户角色决定
  @ApiOperation({ summary: '获取通知记录' })
  async getLogs(@Req() req: any) {
    return this.notificationService.getLogs({
      recipientType: 'customer',
      recipientId: req.user.id,
    });
  }

  @Patch('read/:logId')
  @UseGuards(CustomerAuthGuard)
  @ApiOperation({ summary: '标记通知为已读' })
  async markAsRead(@Param('logId') logId: string) {
    return this.notificationService.markAsRead(logId);
  }
}
