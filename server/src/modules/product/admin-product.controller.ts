import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductQueryDto } from './dto/product-query.dto';
import { AdminAuthGuard } from '../auth/guards/admin-auth.guard';
import { Log } from '../../common/decorators/log.decorator';
import { Permissions } from '../auth/decorators/permissions.decorator';

@ApiTags('管理端 - 商品管理')
@ApiBearerAuth()
@Controller('admin/products')
@UseGuards(AdminAuthGuard)
export class AdminProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  @Permissions('product:create')
  @Log({ module: '商品管理', action: '创建商品' })
  @ApiOperation({ summary: '创建商品' })
  @ApiResponse({
    status: 201,
    description: '商品创建成功',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        name: { type: 'string' },
        price: { type: 'number' },
      },
    },
  })
  async create(@Body() createProductDto: CreateProductDto) {
    const { skus, ...productData } = createProductDto;
    return this.productService.create({
      ...productData,
      skus: skus
        ? {
            create: skus.map((sku) => ({
              ...sku,
              attributes: sku.attributes as any,
            })),
          }
        : undefined,
    } as any);
  }

  @Get()
  @ApiOperation({ summary: '获取商品列表' })
  @ApiResponse({
    status: 200,
    description: '返回商品列表',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          price: { type: 'number' },
          stock: { type: 'number' },
          status: { type: 'string' },
          category: {
            type: 'object',
            properties: {
              name: { type: 'string' },
            },
          },
        },
      },
    },
  })
  async findAll(@Query() query: ProductQueryDto) {
    const { skip, take, categoryId, status, visibility, search } = query;
    const where: any = {};

    if (categoryId) {
      where.categoryId = categoryId;
    }
    if (status) {
      where.status = status;
    }
    if (visibility) {
      where.visibility = visibility;
    }
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
      ];
    }

    return this.productService.findAll({
      skip,
      take,
      where,
      isAdmin: true,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: '获取商品详情' })
  async findOne(@Param('id') id: string) {
    return this.productService.findOne({ id }, true);
  }

  @Patch(':id')
  @Permissions('product:update')
  @Log({ module: '商品管理', action: '更新商品' })
  @ApiOperation({ summary: '更新商品' })
  async update(
    @Param('id') id: string,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    const { skus, ...productData } = updateProductDto;
    return this.productService.update({
      where: { id },
      data: productData as any,
    });
  }

  @Delete(':id')
  @Permissions('product:delete')
  @Log({ module: '商品管理', action: '删除商品' })
  @ApiOperation({ summary: '软删除商品' })
  async remove(@Param('id') id: string) {
    return this.productService.remove({ id });
  }

  @Delete(':id/hard')
  @Permissions('product:delete')
  @Log({ module: '商品管理', action: '硬删除商品' })
  @ApiOperation({ summary: '硬删除商品' })
  async hardDelete(@Param('id') id: string) {
    return this.productService.hardDelete({ id });
  }

  @Patch('bulk-status')
  @Permissions('product:update')
  @Log({ module: '商品管理', action: '批量更新商品状态' })
  @ApiOperation({ summary: '批量更新商品状态（上架/下架）' })
  async bulkUpdateStatus(
    @Body() data: { ids: string[]; status: 'active' | 'inactive' },
  ) {
    const promises = data.ids.map((id) =>
      this.productService.update({
        where: { id },
        data: { status: data.status },
      }),
    );
    return Promise.all(promises);
  }

  @Patch('bulk-price')
  @Permissions('product:update')
  @Log({ module: '商品管理', action: '批量修改商品价格' })
  @ApiOperation({ summary: '批量修改商品价格' })
  async bulkUpdatePrice(
    @Body() data: { ids: string[]; price: number },
  ) {
    const promises = data.ids.map((id) =>
      this.productService.update({
        where: { id },
        data: { price: data.price },
      }),
    );
    return Promise.all(promises);
  }
}
