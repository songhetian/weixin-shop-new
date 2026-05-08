/**
 * 管理员登录 DTO
 */

import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, MaxLength } from 'class-validator';

export class AdminLoginDto {
  @ApiProperty({ description: '管理员邮箱', example: 'admin@example.com' })
  @IsEmail({}, { message: '请输入有效的邮箱地址' })
  email: string;

  @ApiProperty({ description: '登录密码', example: '********' })
  @IsString({ message: '密码必须是字符串' })
  @MinLength(6, { message: '密码不能少于6位' })
  @MaxLength(64, { message: '密码不能超过64位' })
  password: string;
}
