import { IsString, IsEnum, IsObject, IsOptional } from 'class-validator';

export class SendNotificationDto {
  @IsString()
  type: string;

  @IsString()
  templateId: string;

  @IsEnum(['all', 'user', 'role'])
  targetType: 'all' | 'user' | 'role';

  @IsOptional()
  @IsString()
  targetId?: string;

  @IsEnum(['app', 'sms', 'email', 'wechat'])
  channel: 'app' | 'sms' | 'email' | 'wechat';

  @IsObject()
  data: any;
}
