import { Module } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { NotificationAdminController, NotificationCommonController } from './notification.controller';
import { PrismaModule } from '../../common/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [NotificationAdminController, NotificationCommonController],
  providers: [NotificationService],
  exports: [NotificationService],
})
export class NotificationModule {}
