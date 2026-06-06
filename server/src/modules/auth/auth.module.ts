/**
 * 认证模块
 * 提供 JWT 认证、权限控制等功能
 */

import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { WechatService } from './wechat.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { RedisModule } from '../../common/redis/redis.module';
import { AliyunSmsService } from '../../common/sms/aliyun-sms.service';

@Module({
  imports: [
    PrismaModule,
    RedisModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET', 'your-secret-key'),
        signOptions: {
          expiresIn: configService.get<string>(
            'JWT_ACCESS_TOKEN_EXPIRY',
            '1h',
          ),
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, WechatService, JwtStrategy, AliyunSmsService],
  exports: [AuthService, WechatService, JwtModule, PassportModule],
})
export class AuthModule {}
