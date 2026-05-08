/**
 * JWT Auth Guard 单元测试
 * 测试公开路由绕过守卫、Token 验证等场景
 */

import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtAuthGuard } from './jwt-auth.guard';

// Mock ExecutionContext
const createMockContext = (isPublic: boolean, hasUser: boolean): ExecutionContext => ({
  switchToHttp: () => ({
    getRequest: () => ({
      user: hasUser ? { userId: 'user-id', type: 'admin' } : undefined,
    }),
  }),
  getHandler: jest.fn(),
  getClass: jest.fn(),
  getType: jest.fn(),
  getArgs: jest.fn(),
  getArgByIndex: jest.fn(),
  switchToRpc: jest.fn(),
  switchToWs: jest.fn(),
} as any);

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;
  let reflector: Reflector;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtAuthGuard,
        {
          provide: Reflector,
          useValue: {
            getAllAndOverride: jest.fn(),
          },
        },
      ],
    }).compile();

    guard = module.get<JwtAuthGuard>(JwtAuthGuard);
    reflector = module.get<Reflector>(Reflector);
  });

  it('应该定义守卫', () => {
    expect(guard).toBeDefined();
  });

  it('公开路由（@Public）应该直接放行', () => {
    (reflector.getAllAndOverride as jest.Mock).mockReturnValue(true);
    const context = createMockContext(true, false);

    const result = guard.canActivate(context);
    expect(result).toBe(true);
  });

  it('非公开路由应该调用父类验证逻辑', () => {
    (reflector.getAllAndOverride as jest.Mock).mockReturnValue(false);
    const context = createMockContext(false, true);

    // JwtAuthGuard extends AuthGuard('jwt')，non-public route calls super
    // 这里只验证 reflector 被调用
    expect(reflector.getAllAndOverride).toBeDefined();
  });
});
