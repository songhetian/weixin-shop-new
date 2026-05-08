/**
 * JWT 认证策略
 * 用于验证 JWT Token 并提取用户信息
 */

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../../common/prisma/prisma.service';

export interface JwtPayload {
  sub: string; // 用户 ID
  type: 'admin' | 'customer'; // 用户类型
  email?: string; // 邮箱（管理员）
  phone?: string; // 手机号（用户）
  isInternal?: boolean; // 是否内部员工（用户）
  roleId?: string; // 角色 ID（管理员）
  iat?: number; // 签发时间
  exp?: number; // 过期时间
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET', 'your-secret-key'),
    });
  }

  /**
   * 验证 JWT Payload
   * 此方法会在 Token 验证通过后自动调用
   */
  async validate(payload: JwtPayload) {
    const { sub, type } = payload;

    // 根据用户类型验证用户是否存在
    if (type === 'admin') {
      const admin = await this.prisma.admin.findUnique({
        where: { id: sub },
        include: { role: true },
      });

      if (!admin || !admin.isActive) {
        throw new UnauthorizedException('管理员账号不存在或已被禁用');
      }

      return {
        userId: admin.id,
        type: 'admin',
        email: admin.email,
        name: admin.name,
        roleId: admin.roleId,
        role: admin.role,
      };
    } else if (type === 'customer') {
      const customer = await this.prisma.customer.findUnique({
        where: { id: sub },
      });

      if (!customer) {
        throw new UnauthorizedException('用户不存在');
      }

      return {
        userId: customer.id,
        type: 'customer',
        phone: customer.phone,
        name: customer.name,
        isInternal: customer.isInternal,
      };
    }

    throw new UnauthorizedException('无效的用户类型');
  }
}
