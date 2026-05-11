import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  // 创建 Fastify 应用实例
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({
      logger: process.env.NODE_ENV !== 'production',
    }),
  );

  const configService = app.get(ConfigService);

  // 设置全局前缀
  const apiPrefix = configService.get('API_PREFIX', 'api/v1');
  app.setGlobalPrefix(apiPrefix);

  // 启用 CORS
  const corsOrigin = configService.get('CORS_ORIGIN', 'http://localhost:3000').split(',');
  app.enableCors({
    origin: corsOrigin,
    credentials: configService.get('CORS_CREDENTIALS', 'true') === 'true',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'X-Idempotency-Key',
    ],
  });

  // 全局验证管道
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Swagger 文档配置
  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('微信小程序商城系统 API')
      .setDescription('基于 NestJS + Fastify + Prisma 的电商系统后端 API')
      .setVersion('1.0.0')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'JWT',
          description: 'Enter JWT token',
          in: 'header',
        },
        'JWT-auth',
      )
      .addTag('认证管理', '用户登录、注册、权限验证')
      .addTag('商品管理', '商品 CRUD、分类管理、SKU 管理')
      .addTag('订单管理', '订单创建、支付、发货、售后')
      .addTag('营销管理', '优惠券、折扣规则、活动管理')
      .addTag('用户管理', '用户信息、地址管理、购物车')
      .addTag('物流管理', '快递公司、物流轨迹查询')
      .addTag('系统管理', '角色权限、操作日志、系统配置')
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api-docs', app, document, {
      swaggerOptions: {
        persistAuthorization: true,
        tagsSorter: 'alpha',
        operationsSorter: 'alpha',
      },
    });

    console.log(`📚 Swagger 文档地址: http://localhost:${configService.get('SERVER_PORT', 3000)}/api-docs`);
  }

  // 启动应用
  const port = configService.get('SERVER_PORT', 3000);
  await app.listen(port, '0.0.0.0');

  console.log(`🚀 服务端启动成功: http://localhost:${port}/${apiPrefix}`);
  console.log(`🌍 环境: ${process.env.NODE_ENV || 'development'}`);
}

bootstrap().catch(err => {
  console.error('❌ 服务端启动失败:', err);
  process.exit(1);
});