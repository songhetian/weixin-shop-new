import { Module } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatConfigService } from './chat-config.service';
import { ChatController } from './chat.controller';
import { ChatGateway } from './chat.gateway';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { JwtModule } from '@nestjs/jwt';
import { RedisModule } from '../../common/redis/redis.module';
import { BullModule } from '@nestjs/bullmq';
import { ChatProcessor } from './chat.processor';
import { ChatFilterService } from './chat-filter.service';

@Module({
  imports: [
    PrismaModule,
    JwtModule,
    RedisModule,
    BullModule.registerQueue({
      name: 'chat',
    }),
  ],
  controllers: [ChatController],
  providers: [ChatService, ChatGateway, ChatProcessor, ChatFilterService, ChatConfigService],
  exports: [ChatService, ChatConfigService],
})
export class ChatModule {}
