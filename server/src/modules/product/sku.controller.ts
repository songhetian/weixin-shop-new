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
import { SkuService } from './sku.service';
import { AdminAuthGuard } from '../auth/guards/admin-auth.guard';
import { Prisma } from '@prisma/client';

@Controller('admin/skus')
@UseGuards(AdminAuthGuard)
export class SkuController {
  constructor(private readonly skuService: SkuService) {}

  @Post()
  async create(@Body() data: Prisma.ProductSkuCreateInput) {
    return this.skuService.create(data);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.skuService.findOne({ id });
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() data: Prisma.ProductSkuUpdateInput,
  ) {
    return this.skuService.update({
      where: { id },
      data,
    });
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.skuService.remove({ id });
  }

  @Patch(':id/stock')
  async updateStock(
    @Param('id') id: string,
    @Body('quantity') quantity: number,
  ) {
    return this.skuService.updateStock(id, quantity);
  }
}
