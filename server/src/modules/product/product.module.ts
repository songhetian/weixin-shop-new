import { Module } from '@nestjs/common';
import { ProductService } from './product.service';
import { CategoryService } from './category.service';
import { SkuService } from './sku.service';
import { ProductImportService } from './product-import.service';
import { ProductExportService } from './product-export.service';
import { AdminProductController } from './admin-product.controller';
import { StoreProductController } from './store-product.controller';
import { AdminCategoryController } from './admin-category.controller';
import { SkuController } from './sku.controller';
import { ProductBatchController } from './product-batch.controller';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { RedisModule } from '../../common/redis/redis.module';
import { TaskModule } from '../task/task.module';

@Module({
  imports: [PrismaModule, RedisModule, TaskModule],
  controllers: [
    AdminProductController,
    StoreProductController,
    AdminCategoryController,
    SkuController,
    ProductBatchController,
  ],
  providers: [
    ProductService,
    CategoryService,
    SkuService,
    ProductImportService,
    ProductExportService,
  ],
  exports: [ProductService, CategoryService, SkuService],
})
export class ProductModule {}
