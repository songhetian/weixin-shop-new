/**
 * AuthService 单元测试
 * 测试 JWT Token 生成、验证、刷新，密码加密，以及管理员/用户登录
 */

import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException, BadRequestException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { PrismaService } from '../../common/prisma/prisma.service';
import { WechatService } from './wechat.service';

// Mock 数据
const mockAdmin = {
  id: 'admin-id-1',
  email: 'admin@test.com',
  password: '$2b$10$hashedpassword', // bcrypt hash
  name: '超级管理员',
  roleId: 'role-id-1',
  isActive: true,
  role: {
    id: 'role-id-1',
    name: '超级管理员',
    permissions: ['read:all', 'write:all'],
  },
};

const mockCustomer = {
  id: 'customer-id-1',
  phone: '13800138000',
  name: '测试用户',
  avatar: null,
  isInternal: false,
  wechatOpenId: 'test_openid_123',
  wechatUnionId: null,
  email: null,
  password: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  deletedAt: null,
};

// Mock PrismaService
const mockPrismaService = {
  admin: {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
  },
  customer: {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  operationLog: {
    create: jest.fn(),
  },
};

// Mock JwtService
const mockJwtService = {
  signAsync: jest.fn().mockResolvedValue('mock-token'),
  verifyAsync: jest.fn(),
};

// Mock ConfigService - 使用普通函数避免被 clearAllMocks 清除
const mockConfigService = {
  get: (key: string, defaultVal?: any) => {
    const config: Record<string, any> = {
      JWT_ACCESS_TOKEN_EXPIRY: '1h',
      JWT_REFRESH_TOKEN_EXPIRY: '7d',
      BCRYPT_SALT_ROUNDS: 10,
    };
    const val = config[key];
    if (val !== undefined) return val;
    return defaultVal;
  },
};

// Mock WechatService
const mockWechatService = {
  getSessionByCode: jest.fn(),
  verifySmsCode: jest.fn(),
  sendSmsCode: jest.fn(),
};

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: JwtService, useValue: mockJwtService },
        { provide: ConfigService, useValue: mockConfigService },
        { provide: WechatService, useValue: mockWechatService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
  });

  // ======================== Token 生成测试 ========================

  describe('generateTokens', () => {
    it('应该为管理员生成 accessToken 和 refreshToken', async () => {
      mockJwtService.signAsync
        .mockResolvedValueOnce('mock-access-token')
        .mockResolvedValueOnce('mock-refresh-token');

      const result = await service.generateTokens('admin-id-1', 'admin', {
        email: 'admin@test.com',
      });

      expect(result).toHaveProperty('accessToken', 'mock-access-token');
      expect(result).toHaveProperty('refreshToken', 'mock-refresh-token');
      expect(result).toHaveProperty('expiresIn', 3600); // 1h = 3600s
      expect(mockJwtService.signAsync).toHaveBeenCalledTimes(2);
    });

    it('应该正确计算过期秒数（1h = 3600s）', async () => {
      mockJwtService.signAsync
        .mockResolvedValueOnce('access-token')
        .mockResolvedValueOnce('refresh-token');

      const result = await service.generateTokens('user-id', 'customer');
      // 默认配置 JWT_ACCESS_TOKEN_EXPIRY = '1h' = 3600s
      expect(result.expiresIn).toBe(3600);
    });
  });

  // ======================== Token 验证测试 ========================

  describe('verifyToken', () => {
    it('应该成功验证有效 Token', async () => {
      const mockPayload = {
        sub: 'admin-id-1',
        type: 'admin',
        email: 'admin@test.com',
      };
      mockJwtService.verifyAsync.mockResolvedValue(mockPayload);

      const result = await service.verifyToken('valid-token');
      expect(result).toEqual(mockPayload);
    });

    it('无效 Token 应该抛出 UnauthorizedException', async () => {
      mockJwtService.verifyAsync.mockRejectedValue(new Error('jwt expired'));

      await expect(service.verifyToken('expired-token')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('过期 Token 应该返回错误信息 "Token 无效或已过期"', async () => {
      mockJwtService.verifyAsync.mockRejectedValue(new Error('jwt expired'));

      await expect(service.verifyToken('expired-token')).rejects.toThrow(
        'Token 无效或已过期',
      );
    });
  });

  // ======================== Token 刷新测试 ========================

  describe('refreshToken', () => {
    it('管理员 RefreshToken 应该成功刷新', async () => {
      mockJwtService.verifyAsync.mockResolvedValue({
        sub: 'admin-id-1',
        type: 'admin',
      });
      mockPrismaService.admin.findUnique.mockResolvedValue(mockAdmin);
      mockJwtService.signAsync
        .mockResolvedValueOnce('new-access-token')
        .mockResolvedValueOnce('new-refresh-token');

      const result = await service.refreshToken('valid-refresh-token');
      expect(result).toHaveProperty('accessToken', 'new-access-token');
    });

    it('用户 RefreshToken 应该成功刷新', async () => {
      mockJwtService.verifyAsync.mockResolvedValue({
        sub: 'customer-id-1',
        type: 'customer',
      });
      mockPrismaService.customer.findUnique.mockResolvedValue(mockCustomer);
      mockJwtService.signAsync
        .mockResolvedValueOnce('new-access-token')
        .mockResolvedValueOnce('new-refresh-token');

      const result = await service.refreshToken('valid-refresh-token');
      expect(result).toHaveProperty('accessToken', 'new-access-token');
    });

    it('管理员被禁用时应该抛出 UnauthorizedException', async () => {
      mockJwtService.verifyAsync.mockResolvedValue({
        sub: 'admin-id-1',
        type: 'admin',
      });
      mockPrismaService.admin.findUnique.mockResolvedValue({
        ...mockAdmin,
        isActive: false,
      });

      await expect(service.refreshToken('valid-refresh-token')).rejects.toThrow(
        '管理员账号不存在或已被禁用',
      );
    });

    it('用户不存在时应该抛出 UnauthorizedException', async () => {
      mockJwtService.verifyAsync.mockResolvedValue({
        sub: 'non-existent-id',
        type: 'customer',
      });
      mockPrismaService.customer.findUnique.mockResolvedValue(null);

      await expect(service.refreshToken('valid-refresh-token')).rejects.toThrow(
        '用户不存在',
      );
    });
  });

  // ======================== 密码操作测试 ========================

  describe('validatePassword', () => {
    it('正确密码应该返回 true', async () => {
      const plainPassword = 'testpassword123';
      const hashedPassword = await service.hashPassword(plainPassword);
      const result = await service.validatePassword(plainPassword, hashedPassword);
      expect(result).toBe(true);
    });

    it('错误密码应该返回 false', async () => {
      const hashedPassword = await service.hashPassword('correct-password');
      const result = await service.validatePassword('wrong-password', hashedPassword);
      expect(result).toBe(false);
    });
  });

  describe('hashPassword', () => {
    it('应该生成 bcrypt 哈希字符串', async () => {
      const hash = await service.hashPassword('testpassword');
      expect(hash).toMatch(/^\$2b\$/);
    });

    it('相同密码的哈希值应该不同（bcrypt salt）', async () => {
      const hash1 = await service.hashPassword('testpassword');
      const hash2 = await service.hashPassword('testpassword');
      expect(hash1).not.toBe(hash2);
    });
  });

  // ======================== 管理员登录测试 ========================

  describe('adminLogin', () => {
    it('正确凭据应该返回 Token 和管理员信息', async () => {
      // 先创建真实 bcrypt 哈希
      const hashedPwd = await service.hashPassword('correctpassword');
      mockPrismaService.admin.findUnique.mockResolvedValue({
        ...mockAdmin,
        password: hashedPwd,
      });
      mockPrismaService.operationLog.create.mockResolvedValue({});
      mockJwtService.signAsync
        .mockResolvedValueOnce('access-token')
        .mockResolvedValueOnce('refresh-token');

      const result = await service.adminLogin({
        email: 'admin@test.com',
        password: 'correctpassword',
      });

      expect(result).toHaveProperty('accessToken', 'access-token');
      expect(result.admin.email).toBe('admin@test.com');
    });

    it('错误密码应该抛出 UnauthorizedException', async () => {
      const hashedPwd = await service.hashPassword('correctpassword');
      mockPrismaService.admin.findUnique.mockResolvedValue({
        ...mockAdmin,
        password: hashedPwd,
      });

      await expect(
        service.adminLogin({ email: 'admin@test.com', password: 'wrongpassword' }),
      ).rejects.toThrow('邮箱或密码错误');
    });

    it('邮箱不存在应该抛出 UnauthorizedException', async () => {
      mockPrismaService.admin.findUnique.mockResolvedValue(null);

      await expect(
        service.adminLogin({ email: 'notexist@test.com', password: 'anypassword' }),
      ).rejects.toThrow('邮箱或密码错误');
    });

    it('被禁用账号应该抛出 UnauthorizedException', async () => {
      mockPrismaService.admin.findUnique.mockResolvedValue({
        ...mockAdmin,
        isActive: false,
      });

      await expect(
        service.adminLogin({ email: 'admin@test.com', password: 'anypassword' }),
      ).rejects.toThrow('账号已被禁用');
    });
  });

  // ======================== 用户认证测试 ========================

  describe('wechatLogin', () => {
    it('已有用户应该成功登录', async () => {
      mockWechatService.getSessionByCode.mockResolvedValue({
        openId: 'test_openid_123',
        sessionKey: 'mock-session-key',
      });
      mockPrismaService.customer.findFirst.mockResolvedValue(mockCustomer);
      mockPrismaService.customer.update.mockResolvedValue(mockCustomer);
      mockJwtService.signAsync
        .mockResolvedValueOnce('access-token')
        .mockResolvedValueOnce('refresh-token');

      const result = await service.wechatLogin({ code: 'mock_test' });
      expect(result.isNewUser).toBe(false);
      expect(result.accessToken).toBe('access-token');
    });

    it('新用户应该自动注册并登录', async () => {
      mockWechatService.getSessionByCode.mockResolvedValue({
        openId: 'new_openid_456',
        sessionKey: 'mock-session-key',
      });
      mockPrismaService.customer.findFirst.mockResolvedValue(null);
      mockPrismaService.customer.create.mockResolvedValue({
        ...mockCustomer,
        wechatOpenId: 'new_openid_456',
        phone: 'wx_new_openid_456',
      });
      mockJwtService.signAsync
        .mockResolvedValueOnce('access-token')
        .mockResolvedValueOnce('refresh-token');

      const result = await service.wechatLogin({
        code: 'mock_new',
        nickName: '新用户',
      });
      expect(result.isNewUser).toBe(true);
    });
  });

  describe('phoneLogin', () => {
    it('正确验证码应该成功登录', async () => {
      mockWechatService.verifySmsCode.mockResolvedValue(true);
      mockPrismaService.customer.findFirst.mockResolvedValue(mockCustomer);
      mockJwtService.signAsync
        .mockResolvedValueOnce('access-token')
        .mockResolvedValueOnce('refresh-token');

      const result = await service.phoneLogin({
        phone: '13800138000',
        smsCode: '123456',
      });
      expect(result.isNewUser).toBe(false);
      expect(result.customer.phone).toBe('13800138000');
    });

    it('错误验证码应该抛出 BadRequestException', async () => {
      mockWechatService.verifySmsCode.mockResolvedValue(false);

      await expect(
        service.phoneLogin({ phone: '13800138000', smsCode: '000000' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('新手机号应该自动注册', async () => {
      mockWechatService.verifySmsCode.mockResolvedValue(true);
      mockPrismaService.customer.findFirst.mockResolvedValue(null);
      mockPrismaService.customer.create.mockResolvedValue({
        ...mockCustomer,
        phone: '13900139000',
      });
      mockJwtService.signAsync
        .mockResolvedValueOnce('access-token')
        .mockResolvedValueOnce('refresh-token');

      const result = await service.phoneLogin({
        phone: '13900139000',
        smsCode: '123456',
      });
      expect(result.isNewUser).toBe(true);
    });
  });
});
