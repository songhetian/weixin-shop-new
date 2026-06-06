import { Module, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { BullModule } from '@nestjs/bullmq';
import { TerminusModule } from '@nestjs/terminus';
import { APP_GUARD, APP_INTERCEPTOR, APP_FILTER } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HealthController } from './health.controller';
import { PrismaModule } from './common/prisma/prisma.module';
import { RedisModule } from './common/redis/redis.module';
import { OperationLogInterceptor } from './common/interceptors/operation-log.interceptor';
import { IdempotentInterceptor } from './common/interceptors/idempotent.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { DataMaskingInterceptor } from './common/interceptors/data-masking.interceptor';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { AuthModule } from './modules/auth/auth.module';
import { ProductModule } from './modules/product/product.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { CartModule } from './modules/cart/cart.module';
import { OrderModule } from './modules/order/order.module';
import { PaymentModule } from './modules/payment/payment.module';
import { PromotionModule } from './modules/promotion/promotion.module';
import { MarketingModule } from './modules/marketing/marketing.module';
import { LogisticsModule } from './modules/logistics/logistics.module';
import { AfterSalesModule } from './modules/after-sales/after-sales.module';
import { NotificationModule } from './modules/notification/notification.module';
import { StatisticsModule } from './modules/statistics/statistics.module';
import { SystemLogModule } from './modules/system-log/system-log.module';
import { OrderQueueModule } from './modules/order-queue/order-queue.module';
import { EventsModule } from './modules/events/events.module';
import { SystemModule } from './modules/system/system.module';
import { ChatModule } from './modules/chat/chat.module';
import { JwtAuthGuard } from './modules/auth/guards/jwt-auth.guard';
import { SanitizeMiddleware } from './common/middleware/sanitize.middleware';
import { ResponseTimeMiddleware } from './common/middleware/response-time.middleware';
import { ThrottlerStorageRedisService } from 'nestjs-throttler-storage-redis';
import { validate } from './config/env.validation';

@Module({
  imports: [
    // 配置模块
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['../../.env.local', '../../.env'],
      validate,
    }),

    // 健康检查模块
    TerminusModule,

    // 限流模块
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        throttlers: [
          {
            ttl: config.get('THROTTLE_TTL', 60),
            limit: config.get('THROTTLE_LIMIT', 60),
          },
        ],
        storage: new ThrottlerStorageRedisService({
          host: config.get('REDIS_HOST', 'localhost'),
          port: config.get('REDIS_PORT', 6379),
          password: config.get('REDIS_PASSWORD') || undefined,
          db: config.get('REDIS_DB', 0),
        }),
      }),
    }),

    // 数据库模块
    PrismaModule,

    // Redis 缓存模块
    RedisModule,

    // 消息队列模块
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          host: config.get('REDIS_HOST', 'localhost'),
          port: config.get('REDIS_PORT', 6379),
          password: config.get('REDIS_PASSWORD') || undefined,
          db: config.get('REDIS_DB', 0),
        },
      }),
    }),

    // 认证模块
    AuthModule,

    // 业务模块
    ProductModule,
    InventoryModule,
    CartModule,
    OrderModule,
    PaymentModule,
    PromotionModule,
    MarketingModule,
    LogisticsModule,
    AfterSalesModule,
    NotificationModule,
    StatisticsModule,
    SystemLogModule,
    OrderQueueModule,
    EventsModule,
    SystemModule,
    ChatModule,
  ],
  controllers: [AppController, HealthController],
  providers: [
    AppService,
    // 全局响应转换拦截器 (Ant Design Pro 标准)
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
    // 全局数据脱敏拦截器
    {
      provide: APP_INTERCEPTOR,
      useClass: DataMaskingInterceptor,
    },
    // 全局操作日志拦截器
    {
      provide: APP_INTERCEPTOR,
      useClass: OperationLogInterceptor,
    },
    // 全局幂等性拦截器
    {
      provide: APP_INTERCEPTOR,
      useClass: IdempotentInterceptor,
    },
    // 全局异常过滤器 (Ant Design Pro 标准)
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    // 全局启用 JWT 认证守卫
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(SanitizeMiddleware, ResponseTimeMiddleware).forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
