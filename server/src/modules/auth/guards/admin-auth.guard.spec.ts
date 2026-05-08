/**
 * AdminAuthGuard 单元测试
 * 测试管理员守卫的各种场景
 */

import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AdminAuthGuard } from './admin-auth.guard';

const createMockContext = (user: any, isPublic = false): ExecutionContext => ({
  switchToHttp: () => ({
    getRequest: () => ({ user }),
  }),
  getHandler: jest.fn(),
  getClass: jest.fn(),
  getType: jest.fn(),
  getArgs: jest.fn(),
  getArgByIndex: jest.fn(),
  switchToRpc: jest.fn(),
  switchToWs: jest.fn(),
} as any);

describe('AdminAuthGuard', () => {
  let guard: AdminAuthGuard;
  let reflector: Reflector;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminAuthGuard,
        {
          provide: Reflector,
          useValue: {
            getAllAndOverride: jest.fn(),
          },
        },
      ],
    }).compile();

    guard = module.get<AdminAuthGuard>(AdminAuthGuard);
    reflector = module.get<Reflector>(Reflector);
  });

  it('应该定义守卫', () => {
    expect(guard).toBeDefined();
  });

  it('公开路由应该直接放行', () => {
    (reflector.getAllAndOverride as jest.Mock).mockReturnValue(true);
    const context = createMockContext(null);
    const result = guard.canActivate(context);
    expect(result).toBe(true);
  });

  it('管理员用户应该通过验证', () => {
    (reflector.getAllAndOverride as jest.Mock).mockReturnValue(false);
    const context = createMockContext({ userId: 'admin-id', type: 'admin' });
    const result = guard.canActivate(context);
    expect(result).toBe(true);
  });

  it('未登录用户应该抛出 UnauthorizedException', () => {
    (reflector.getAllAndOverride as jest.Mock).mockReturnValue(false);
    const context = createMockContext(null);
    expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);
  });

  it('普通用户（customer）应该被拒绝', () => {
    (reflector.getAllAndOverride as jest.Mock).mockReturnValue(false);
    const context = createMockContext({ userId: 'user-id', type: 'customer' });
    expect(() => guard.canActivate(context)).toThrow('需要管理员权限');
  });
});
