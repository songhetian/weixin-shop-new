import { Module } from '@nestjs/common';
import { RoleService } from './role.service';
import { AdminService } from './admin.service';
import { AdminRoleController } from './admin-role.controller';
import { AdminAccountController } from './admin-account.controller';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { CustomerService } from './customer.service';
import { CustomerAdminController } from './customer-admin.controller';

@Module({
  imports: [PrismaModule],
  controllers: [AdminRoleController, AdminAccountController, CustomerAdminController],
  providers: [RoleService, AdminService, CustomerService],
  exports: [RoleService, AdminService, CustomerService],
})
export class SystemModule {}
