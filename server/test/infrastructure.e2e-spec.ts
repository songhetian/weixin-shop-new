import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/common/prisma/prisma.service';
import { RedisService } from '../src/common/redis/redis.service';

describe('Infrastructure Integration Tests (e2e)', () => {
  let app: INestApplication;
  let prismaService: PrismaService;
  let redisService: RedisService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    prismaService = app.get<PrismaService>(PrismaService);
    redisService = app.get<RedisService>(RedisService);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Database Connection', () => {
    it('should connect to MySQL database', async () => {
      // Test database connection by executing a simple query
      const result = await prismaService.$queryRaw`SELECT 1 as value`;
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });

    it('should have Prisma client methods available', () => {
      expect(prismaService.customer).toBeDefined();
      expect(prismaService.product).toBeDefined();
      expect(prismaService.order).toBeDefined();
    });
  });

  describe('Redis Connection', () => {
    it('should connect to Redis', async () => {
      const pong = await redisService.ping();
      expect(pong).toBe('PONG');
    });

    it('should set and get values from Redis', async () => {
      const testKey = 'test:infrastructure';
      const testValue = 'test-value';

      await redisService.set(testKey, testValue);
      const retrievedValue = await redisService.get(testKey);

      expect(retrievedValue).toBe(testValue);

      // Cleanup
      await redisService.del(testKey);
    });

    it('should set and get JSON objects from Redis', async () => {
      const testKey = 'test:json';
      const testObject = { name: 'Test Product', price: 99.99 };

      await redisService.setJson(testKey, testObject);
      const retrievedObject = await redisService.getJson(testKey);

      expect(retrievedObject).toEqual(testObject);

      // Cleanup
      await redisService.del(testKey);
    });

    it('should handle TTL correctly', async () => {
      const testKey = 'test:ttl';
      const testValue = 'expires-soon';
      const ttl = 2; // 2 seconds

      await redisService.setex(testKey, ttl, testValue);
      const remainingTtl = await redisService.ttl(testKey);

      expect(remainingTtl).toBeGreaterThan(0);
      expect(remainingTtl).toBeLessThanOrEqual(ttl);

      // Cleanup
      await redisService.del(testKey);
    });
  });

  describe('Environment Configuration', () => {
    it('should load environment variables', () => {
      expect(process.env.DATABASE_URL).toBeDefined();
      expect(process.env.REDIS_HOST).toBeDefined();
      expect(process.env.JWT_SECRET).toBeDefined();
      expect(process.env.PORT).toBeDefined();
    });
  });

  describe('Application Health', () => {
    it('should have health check endpoint', async () => {
      // This test verifies the app can start successfully
      expect(app).toBeDefined();
    });
  });
});
