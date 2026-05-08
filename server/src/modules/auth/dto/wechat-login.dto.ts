/**
 * 微信登录 DTO
 */

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class WechatLoginDto {
  @ApiProperty({ description: '微信登录临时凭证 code', example: 'wx_code_123456' })
  @IsString({ message: 'code 必须是字符串' })
  @IsNotEmpty({ message: 'code 不能为空' })
  code: string;

  @ApiPropertyOptional({ description: '加密的用户数据（用于获取手机号）' })
  @IsString()
  @IsOptional()
  encryptedData?: string;

  @ApiPropertyOptional({ description: '加密算法初始向量' })
  @IsString()
  @IsOptional()
  iv?: string;

  @ApiPropertyOptional({ description: '用户昵称' })
  @IsString()
  @IsOptional()
  nickName?: string;

  @ApiPropertyOptional({ description: '用户头像 URL' })
  @IsString()
  @IsOptional()
  avatarUrl?: string;
}
