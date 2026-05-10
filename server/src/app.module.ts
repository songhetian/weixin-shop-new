import { Module, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HealthController } from './health.controller';
import { PrismaModule } from './common/prisma/prisma.module';
import { RedisModule } from './common/redis/redis.module';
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
import { JwtAuthGuard } from './modules/auth/guards/jwt-auth.guard';
import { SanitizeMiddleware } from './common/middleware/sanitize.middleware';
import { validate } from './config/env.validation';

@Module({
  imports: [
    // 配置模块
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
      validate,
    }),

    // 限流模块
    ThrottlerModule.forRoot({
      ttl: parseInt(process.env.THROTTLE_TTL || '60'),
      limit: parseInt(process.env.THROTTLE_LIMIT || '60'),
    }),

    // 数据库模块
    PrismaModule,

    // Redis 缓存模块
    RedisModule,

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
    // UserModule,
    // AdminModule,
    // MarketingModule,
    // LogisticsModule,
    // AdminModule,
  ],
  controllers: [AppController, HealthController],
  providers: [
    AppService,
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
    consumer
      .apply(SanitizeMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
    }
    }