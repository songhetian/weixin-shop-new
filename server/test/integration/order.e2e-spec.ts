import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ExecutionContext, Injectable } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { PrismaService } from '../../src/common/prisma/prisma.service';
import { CustomerAuthGuard } from '../../src/modules/auth/guards/customer-auth.guard';

@Injectable()
class MockCustomerAuthGuard {
  canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    req.user = { userId: 'test-user-id', type: 'customer' };
    return true;
  }
}

describe('Order Integration Flow (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let customer: any;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
    .overrideGuard(CustomerAuthGuard)
    .useClass(MockCustomerAuthGuard)
    .compile();

    app = moduleFixture.createNestApplication<NestFastifyApplication>(new FastifyAdapter());
    await app.init();
    await (app.getHttpAdapter().getInstance() as any).ready();

    prisma = app.get<PrismaService>(PrismaService);
    
    // 清理数据
    await prisma.customer.deleteMany({ where: { phone: '13800000000' } });
    
    // 创建测试客户
    customer = await prisma.customer.create({
      data: {
        id: 'test-user-id',
        phone: '13800000000',
        name: 'Test Customer',
      },
    });

    // 创建测试分类和商品
    const category = await prisma.category.upsert({
      where: { name: 'Test Category' },
      update: {},
      create: {
        name: 'Test Category',
      },
    });

    await prisma.product.upsert({
      where: { id: 'p1' },
      update: { stock: 100 },
      create: {
        id: 'p1',
        name: 'Test Product',
        price: 100,
        stock: 100,
        categoryId: category.id,
      },
    });
  });

  it('should complete a full order flow', async () => {
    // 创建测试地址
    const address = await prisma.address.create({
      data: {
        customerId: 'test-user-id',
        name: 'Test',
        phone: '13800000000',
        province: 'Test',
        city: 'Test',
        district: 'Test',
        detail: 'Test',
      },
    });

    // 2. 创建订单 (已绕过认证)
    const orderRes = await request(app.getHttpServer())
      .post('/store/orders')
      .send({ addressId: address.id, items: [{ productId: 'p1', quantity: 1 }] });
    
    const orderId = orderRes.body.id;
    expect(orderRes.status).toBe(201);

    // 4. 支付订单
    await request(app.getHttpServer())
      .post('/store/payments/wechat')
      .send({ orderId });

    // 5. 模拟支付回调
    await request(app.getHttpServer())
      .post('/store/payments/wechat/callback')
      .send({ out_trade_no: 'PAY123', trade_state: 'SUCCESS' });

    // 6. 验证订单状态
    const checkRes = await request(app.getHttpServer())
      .get(`/store/orders/${orderId}`);
    
    expect(checkRes.body.status).toBe('paid');
  });

  afterAll(async () => {
    await app.close();
  });
});
