import { Controller, Get, Query, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ProductService } from './product.service';
import { ProductQueryDto } from './dto/product-query.dto';

@ApiTags('小程序端 - 商品管理')
@Controller('store/products')
export class StoreProductController {
  constructor(private readonly productService: ProductService) {}

  @Get()
  @ApiOperation({ summary: '获取公开商品列表' })
  async findAll(@Query() query: ProductQueryDto) {
    const { skip, take, categoryId, search } = query;
    return this.productService.findAll({
      skip,
      take,
      where: {
        status: 'active', // 仅返回上架商品
        visibility: 'public',
        categoryId,
        name: search ? { contains: search } : undefined,
      },
      isAdmin: false,
    });
  }

  @Get('recommend')
  @ApiOperation({ summary: '获取推荐商品' })
  async findRecommend(@Query('limit') limit = 10) {
    return this.productService.findAll({
      take: Number(limit),
      where: { status: 'active', visibility: 'public' },
      isAdmin: false,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: '获取商品详情' })
  async findOne(@Param('id') id: string) {
    return this.productService.findOne({ id }, false);
  }
}
