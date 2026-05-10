import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CategoryService } from './category.service';
import { AdminAuthGuard } from '../auth/guards/admin-auth.guard';
import { Prisma } from '@prisma/client';

@ApiTags('管理端 - 分类管理')
@ApiBearerAuth()
@Controller('admin/categories')
@UseGuards(AdminAuthGuard)
export class AdminCategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post()
  @ApiOperation({ summary: '创建分类' })
  async create(@Body() data: Prisma.CategoryCreateInput) {
    return this.categoryService.create(data);
  }

  @Get()
  @ApiOperation({ summary: '获取分类列表' })
  async findAll() {
    return this.categoryService.findAll({});
  }

  @Get('tree')
  @ApiOperation({ summary: '获取分类树' })
  async getTree() {
    return this.categoryService.getTree();
  }

  @Get(':id')
  @ApiOperation({ summary: '获取分类详情' })
  async findOne(@Param('id') id: string) {
    return this.categoryService.findOne({ id });
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新分类' })
  async update(
    @Param('id') id: string,
    @Body() data: Prisma.CategoryUpdateInput,
  ) {
    return this.categoryService.update({
      where: { id },
      data,
    });
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除分类' })
  async remove(@Param('id') id: string) {
    return this.categoryService.remove({ id });
  }

  @Patch('sort')
  @ApiOperation({ summary: '批量排序' })
  async sort(@Body() data: { id: string; sort: number }[]) {
    const promises = data.map((item) =>
      this.categoryService.update({
        where: { id: item.id },
        data: { sort: item.sort },
      }),
    );
    return Promise.all(promises);
  }
}
