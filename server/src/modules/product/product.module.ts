import { Module } from '@nestjs/common';
import { ProductService } from './product.service';
import { CategoryService } from './category.service';
import { SkuService } from './sku.service';
import { PrismaModule } from '../../common/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [ProductService, CategoryService, SkuService],
  exports: [ProductService, CategoryService, SkuService],
})
export class ProductModule {}
