/**
 * WechatService 单元测试
 * 测试微信 API 调用（mock）和短信验证码功能
 */

import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { BadRequestException } from '@nestjs/common';
import { WechatService } from './wechat.service';
import { RedisService } from '../../common/redis/redis.service';

const mockRedisService = {
  set: jest.fn(),
  get: jest.fn(),
  del: jest.fn(),
};

const mockConfigService = {
  get: jest.fn().mockImplementation((key: string, defaultVal?: any) => {
    const config: Record<string, any> = {
      WECHAT_APP_ID: 'test_app_id',
      WECHAT_APP_SECRET: 'test_app_secret',
      NODE_ENV: 'development', // 开发模式
    };
    return config[key] ?? defaultVal;
  }),
};

describe('WechatService', () => {
  let service: WechatService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WechatService,
        { provide: RedisService, useValue: mockRedisService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<WechatService>(WechatService);
    jest.clearAllMocks();
  });

  it('应该定义服务', () => {
    expect(service).toBeDefined();
  });

  describe('getSessionByCode (dev mock mode)', () => {
    it('开发环境下 mock_* code 应该返回 mock openId', async () => {
      const result = await service.getSessionByCode('mock_test123');

      expect(result).toHaveProperty('openId', 'mock_openid_test123');
      expect(result).toHaveProperty('sessionKey', 'mock_session_key');
    });

    it('不同的 mock code 应该返回不同的 openId', async () => {
      const result1 = await service.getSessionByCode('mock_user1');
      const result2 = await service.getSessionByCode('mock_user2');

      expect(result1.openId).not.toBe(result2.openId);
    });
  });

  describe('sendSmsCode', () => {
    it('开发环境下应该直接返回验证码', async () => {
      mockRedisService.set.mockResolvedValue('OK');

      const result = await service.sendSmsCode('13800138000');

      expect(result).toHaveProperty('code');
      expect(result.code).toMatch(/^\d{6}$/);
      expect(mockRedisService.set).toHaveBeenCalledWith(
        'sms:code:13800138000',
        expect.any(String),
        300,
      );
    });
  });

  describe('verifySmsCode', () => {
    it('正确验证码应该返回 true 并删除 Redis 记录', async () => {
      mockRedisService.get.mockResolvedValue('123456');
      mockRedisService.del.mockResolvedValue(1);

      const result = await service.verifySmsCode('13800138000', '123456');

      expect(result).toBe(true);
      expect(mockRedisService.del).toHaveBeenCalledWith('sms:code:13800138000');
    });

    it('错误验证码应该返回 false', async () => {
      mockRedisService.get.mockResolvedValue('654321');

      const result = await service.verifySmsCode('13800138000', '000000');

      expect(result).toBe(false);
      expect(mockRedisService.del).not.toHaveBeenCalled();
    });

    it('已过期（Redis 无记录）应该返回 false', async () => {
      mockRedisService.get.mockResolvedValue(null);

      const result = await service.verifySmsCode('13800138000', '123456');

      expect(result).toBe(false);
    });
  });
});
