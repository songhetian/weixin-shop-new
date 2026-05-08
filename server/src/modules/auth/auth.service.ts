/**
 * 认证服务
 * 处理 JWT Token 生成、验证和刷新，管理员登录，用户登录
 */

import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../common/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { JwtPayload } from './strategies/jwt.strategy';
import { AdminLoginDto } from './dto/admin-login.dto';
import { WechatLoginDto } from './dto/wechat-login.dto';
import { PhoneLoginDto } from './dto/phone-login.dto';
import { WechatService } from './wechat.service';

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface AdminLoginResponse extends TokenResponse {
  admin: {
    id: string;
    name: string;
    email: string;
    roleId: string;
    role: { id: string; name: string; permissions: unknown } | null;
  };
}

export interface CustomerLoginResponse extends TokenResponse {
  customer: {
    id: string;
    name: string | null;
    phone: string;
    avatar: string | null;
    isInternal: boolean;
  };
  isNewUser: boolean;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private jwtService: JwtService,
    private prisma: PrismaService,
    private configService: ConfigService,
    private wechatService: WechatService,
  ) {}

  /**
   * 生成 JWT Token
   */
  async generateTokens(
    userId: string,
    type: 'admin' | 'customer',
    additionalPayload?: Record<string, any>,
  ): Promise<TokenResponse> {
    const payload: JwtPayload = {
      sub: userId,
      type,
      ...additionalPayload,
    };

    const accessTokenExpiry = this.configService.get<string>(
      'JWT_ACCESS_TOKEN_EXPIRY',
      '1h',
    );
    const refreshTokenExpiry = this.configService.get<string>(
      'JWT_REFRESH_TOKEN_EXPIRY',
      '7d',
    );

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        expiresIn: accessTokenExpiry,
      }),
      this.jwtService.signAsync(payload, {
        expiresIn: refreshTokenExpiry,
      }),
    ]);

    // 计算过期时间（秒）
    const expiresIn = this.parseExpiry(accessTokenExpiry);

    return {
      accessToken,
      refreshToken,
      expiresIn,
    };
  }

  /**
   * 验证 Token
   */
  async verifyToken(token: string): Promise<JwtPayload> {
    try {
      return await this.jwtService.verifyAsync<JwtPayload>(token);
    } catch (error) {
      throw new UnauthorizedException('Token 无效或已过期');
    }
  }

  /**
   * 刷新 Token
   */
  async refreshToken(refreshToken: string): Promise<TokenResponse> {
    try {
      const payload = await this.verifyToken(refreshToken);

      // 验证用户是否仍然存在且有效
      if (payload.type === 'admin') {
        const admin = await this.prisma.admin.findUnique({
          where: { id: payload.sub },
        });

        if (!admin || !admin.isActive) {
          throw new UnauthorizedException('管理员账号不存在或已被禁用');
        }

        return this.generateTokens(admin.id, 'admin', {
          email: admin.email,
          roleId: admin.roleId,
        });
      } else if (payload.type === 'customer') {
        const customer = await this.prisma.customer.findUnique({
          where: { id: payload.sub },
        });

        if (!customer) {
          throw new UnauthorizedException('用户不存在');
        }

        return this.generateTokens(customer.id, 'customer', {
          phone: customer.phone,
          isInternal: customer.isInternal,
        });
      }

      throw new UnauthorizedException('无效的用户类型');
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('刷新 Token 失败');
    }
  }

  /**
   * 验证密码
   */
  async validatePassword(
    plainPassword: string,
    hashedPassword: string,
  ): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  /**
   * 加密密码
   */
  async hashPassword(password: string): Promise<string> {
    const saltRounds = this.configService.get<number>('BCRYPT_SALT_ROUNDS', 10);
    return bcrypt.hash(password, saltRounds);
  }

  /**
   * 解析过期时间字符串为秒数
   */
  private parseExpiry(expiry: string): number {
    const unit = expiry.slice(-1);
    const value = parseInt(expiry.slice(0, -1));

    switch (unit) {
      case 's':
        return value;
      case 'm':
        return value * 60;
      case 'h':
        return value * 60 * 60;
      case 'd':
        return value * 24 * 60 * 60;
      default:
        return 3600; // 默认 1 小时
    }
  }

  /**
   * 验证管理员登录凭据
   */
  async validateAdmin(email: string, password: string) {
    const admin = await this.prisma.admin.findUnique({
      where: { email },
      include: { role: true },
    });

    if (!admin) {
      throw new UnauthorizedException('邮箱或密码错误');
    }

    if (!admin.isActive) {
      throw new UnauthorizedException('账号已被禁用');
    }

    const isPasswordValid = await this.validatePassword(
      password,
      admin.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('邮箱或密码错误');
    }

    return admin;
  }

  /**
   * 管理员登录
   */
  async adminLogin(dto: AdminLoginDto): Promise<AdminLoginResponse> {
    const admin = await this.validateAdmin(dto.email, dto.password);

    // 记录操作日志
    try {
      await this.prisma.operationLog.create({
        data: {
          adminId: admin.id,
          action: 'LOGIN',
          module: 'auth',
          content: `管理员 ${admin.email} 登录成功`,
          ip: '0.0.0.0',
        },
      });
    } catch (error) {
      // 日志记录失败不影响登录
      this.logger.warn(`记录管理员登录日志失败: ${error}`);
    }

    const tokens = await this.generateTokens(admin.id, 'admin', {
      email: admin.email,
      roleId: admin.roleId,
    });

    return {
      ...tokens,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        roleId: admin.roleId,
        role: admin.role
          ? {
              id: admin.role.id,
              name: admin.role.name,
              permissions: admin.role.permissions,
            }
          : null,
      },
    };
  }

  /**
   * 微信一键登录
   * 注意：Customer 的 phone 字段在 Schema 中是 NOT NULL unique，
   * 微信登录时使用 openId 作为标识，phone 使用 openId 填充（后续可通过手机号绑定更新）
   */
  async wechatLogin(dto: WechatLoginDto): Promise<CustomerLoginResponse> {
    // 获取微信 openId
    const session = await this.wechatService.getSessionByCode(dto.code);
    const { openId } = session;

    // 查找或创建用户
    let isNewUser = false;
    let customer = await this.prisma.customer.findFirst({
      where: { wechatOpenId: openId },
    });

    if (!customer) {
      isNewUser = true;
      // 新用户：用 openId 填充 phone 字段作为占位（未绑定手机号）
      // 检查是否已有该 openId 对应的手机号占位记录
      const placeholder = `wx_${openId}`;
      customer = await this.prisma.customer.create({
        data: {
          wechatOpenId: openId,
          phone: placeholder,
          name: dto.nickName || null,
          avatar: dto.avatarUrl || null,
          isInternal: false,
        },
      });
      this.logger.log(`新用户注册(微信) - OpenID: ${openId}`);
    } else {
      // 更新用户信息
      customer = await this.prisma.customer.update({
        where: { id: customer.id },
        data: {
          name: dto.nickName || customer.name,
          avatar: dto.avatarUrl || customer.avatar,
        },
      });
    }

    const tokens = await this.generateTokens(customer.id, 'customer', {
      phone: customer.phone,
      isInternal: customer.isInternal,
    });

    return {
      ...tokens,
      customer: {
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        avatar: customer.avatar,
        isInternal: customer.isInternal,
      },
      isNewUser,
    };
  }

  /**
   * 手机号登录
   */
  async phoneLogin(dto: PhoneLoginDto): Promise<CustomerLoginResponse> {
    // 验证短信验证码
    const isCodeValid = await this.wechatService.verifySmsCode(
      dto.phone,
      dto.smsCode,
    );

    if (!isCodeValid) {
      throw new BadRequestException('验证码错误或已过期');
    }

    // 查找或创建用户
    let isNewUser = false;
    let customer = await this.prisma.customer.findFirst({
      where: { phone: dto.phone },
    });

    if (!customer) {
      isNewUser = true;
      customer = await this.prisma.customer.create({
        data: {
          phone: dto.phone,
          isInternal: false,
        },
      });
      this.logger.log(`新用户注册(手机号) - 手机号: ${dto.phone}`);
    }

    const tokens = await this.generateTokens(customer.id, 'customer', {
      phone: customer.phone,
      isInternal: customer.isInternal,
    });

    return {
      ...tokens,
      customer: {
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        avatar: customer.avatar,
        isInternal: customer.isInternal,
      },
      isNewUser,
    };
  }

  /**
   * 检查用户权限
   */
  async checkPermissions(
    userId: string,
    requiredPermissions: string[],
  ): Promise<boolean> {
    const admin = await this.prisma.admin.findUnique({
      where: { id: userId },
      include: { role: true },
    });

    if (!admin || !admin.role) {
      return false;
    }

    const userPermissions = admin.role.permissions as string[];

    return requiredPermissions.every((permission) =>
      userPermissions.includes(permission),
    );
  }
}
