import { Module } from '@nestjs/common';
import { RoleService } from './role.service';
import { AdminService } from './admin.service';
import { AdminRoleController } from './admin-role.controller';
import { AdminAccountController } from './admin-account.controller';
import { PrismaModule } from '../../common/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [AdminRoleController, AdminAccountController],
  providers: [RoleService, AdminService],
  exports: [RoleService, AdminService],
})
export class SystemModule {}
