/**
 * 认证控制器
 * 处理管理员登录、用户登录（微信/手机号）、Token 刷新等
 */

import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { WechatService } from './wechat.service';
import { AdminLoginDto } from './dto/admin-login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { WechatLoginDto } from './dto/wechat-login.dto';
import { PhoneLoginDto, SendSmsDto } from './dto/phone-login.dto';
import { Public } from './decorators/public.decorator';
import { CurrentUser } from './decorators/current-user.decorator';
import { AdminAuthGuard } from './guards/admin-auth.guard';
import { CustomerAuthGuard } from './guards/customer-auth.guard';

@ApiTags('认证管理')
@Controller()
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly wechatService: WechatService,
  ) {}

  // ======================== 管理员认证接口 ========================

  /**
   * 管理员登录
   * POST /admin/auth/login
   */
  @Public()
  @Post('admin/auth/login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '管理员登录', description: '使用邮箱和密码登录管理端' })
  @ApiResponse({ status: 200, description: '登录成功，返回 Token 和管理员信息' })
  @ApiResponse({ status: 401, description: '邮箱或密码错误' })
  async adminLogin(@Body() dto: AdminLoginDto) {
    return this.authService.adminLogin(dto);
  }

  /**
   * 管理员 Token 刷新
   * POST /admin/auth/refresh
   */
  @Public()
  @Post('admin/auth/refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '刷新管理员 Token' })
  @ApiResponse({ status: 200, description: '刷新成功' })
  async adminRefreshToken(@Body() dto: RefreshTokenDto) {
    return this.authService.refreshToken(dto.refreshToken);
  }

  /**
   * 获取当前管理员信息
   * GET /admin/auth/profile
   */
  @ApiBearerAuth('JWT-auth')
  @UseGuards(AdminAuthGuard)
  @Get('admin/auth/profile')
  @ApiOperation({ summary: '获取当前管理员信息' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getAdminProfile(@CurrentUser() user: any) {
    return this.authService['prisma'].admin.findUnique({
      where: { id: user.userId },
      select: {
        id: true,
        name: true,
        email: true,
        roleId: true,
        isActive: true,
        createdAt: true,
        role: {
          select: {
            id: true,
            name: true,
            description: true,
            permissions: true,
          },
        },
      },
    });
  }

  // ======================== 用户认证接口 ========================

  /**
   * 微信一键登录
   * POST /store/auth/wechat-login
   */
  @Public()
  @Post('store/auth/wechat-login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '微信一键登录',
    description: '通过微信临时 code 获取 openId 并完成登录',
  })
  @ApiResponse({ status: 200, description: '登录成功，返回 Token 和用户信息' })
  async wechatLogin(@Body() dto: WechatLoginDto) {
    return this.authService.wechatLogin(dto);
  }

  /**
   * 手机号登录
   * POST /store/auth/phone-login
   */
  @Public()
  @Post('store/auth/phone-login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '手机号登录',
    description: '通过手机号和短信验证码完成登录',
  })
  @ApiResponse({ status: 200, description: '登录成功，返回 Token 和用户信息' })
  @ApiResponse({ status: 400, description: '验证码错误或已过期' })
  async phoneLogin(@Body() dto: PhoneLoginDto) {
    return this.authService.phoneLogin(dto);
  }

  /**
   * 发送短信验证码
   * POST /store/auth/send-sms
   */
  @Public()
  @Post('store/auth/send-sms')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '发送短信验证码',
    description: '向指定手机号发送登录验证码，5分钟内有效',
  })
  @ApiResponse({ status: 200, description: '发送成功' })
  async sendSms(@Body() dto: SendSmsDto) {
    return this.wechatService.sendSmsCode(dto.phone);
  }

  /**
   * 用户 Token 刷新
   * POST /store/auth/refresh
   */
  @Public()
  @Post('store/auth/refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '刷新用户 Token' })
  @ApiResponse({ status: 200, description: '刷新成功' })
  async customerRefreshToken(@Body() dto: RefreshTokenDto) {
    return this.authService.refreshToken(dto.refreshToken);
  }

  /**
   * 获取当前用户信息
   * GET /store/auth/profile
   */
  @ApiBearerAuth('JWT-auth')
  @UseGuards(CustomerAuthGuard)
  @Get('store/auth/profile')
  @ApiOperation({ summary: '获取当前用户信息' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getCustomerProfile(@CurrentUser() user: any) {
    return this.authService['prisma'].customer.findUnique({
      where: { id: user.userId },
      select: {
        id: true,
        name: true,
        phone: true,
        avatar: true,
        isInternal: true,
        createdAt: true,
      },
    });
  }
}
