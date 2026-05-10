import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';

describe('Order Integration Flow (e2e)', () => {
  let app: INestApplication;
  let token: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication<NestFastifyApplication>(new FastifyAdapter());
    await app.init();
    await (app.getHttpAdapter().getInstance() as any).ready();
  });

  it('should complete a full order flow', async () => {
    // 1. 登录
    const loginRes = await request(app.getHttpServer())
      .post('/admin/auth/login')
      .send({ email: 'admin@example.com', password: 'password' });
    token = loginRes.body.token;

    // 2. 加入购物车
    await request(app.getHttpServer())
      .post('/store/cart/add')
      .set('Authorization', `Bearer ${token}`)
      .send({ productId: 'p1', quantity: 1 });

    // 3. 创建订单
    const orderRes = await request(app.getHttpServer())
      .post('/store/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({ addressId: 'addr-1', items: [{ productId: 'p1', quantity: 1 }] });
    
    const orderId = orderRes.body.id;
    expect(orderRes.status).toBe(201);

    // 4. 支付订单
    await request(app.getHttpServer())
      .post('/store/payments/wechat')
      .set('Authorization', `Bearer ${token}`)
      .send({ orderId });

    // 5. 模拟支付回调
    await request(app.getHttpServer())
      .post('/store/payments/wechat/callback')
      .send({ out_trade_no: 'PAY123', trade_state: 'SUCCESS' });

    // 6. 验证订单状态
    const checkRes = await request(app.getHttpServer())
      .get(`/store/orders/${orderId}`)
      .set('Authorization', `Bearer ${token}`);
    
    expect(checkRes.body.status).toBe('paid');
  });

  afterAll(async () => {
    await app.close();
  });
});
