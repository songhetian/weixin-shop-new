import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { CartService } from './cart.service';
import { AddToCartDto, UpdateCartItemDto } from './dto/cart.dto';
import { CustomerAuthGuard } from '../auth/guards/customer-auth.guard';
import { Idempotent } from '../../common/decorators/idempotent.decorator';

@ApiTags('小程序端 - 购物车')
@ApiBearerAuth()
@Controller('store/cart')
@UseGuards(CustomerAuthGuard)
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post('add')
  @Idempotent({
    prefix: 'store-cart-add',
    ttl: 60,
    message: '加购请求已处理，请勿重复点击',
    missingKeyMessage: '加入购物车需携带幂等请求头 X-Idempotency-Key',
  })
  @ApiOperation({ summary: '加入购物车' })
  @ApiResponse({
    status: 201,
    description: '成功加入购物车',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        quantity: { type: 'number' },
      },
    },
  })
  async addToCart(@Body() dto: AddToCartDto, @Req() req: any) {
    return this.cartService.addToCart(
      req.user.id,
      dto.productId,
      dto.skuId || null,
      dto.quantity,
    );
  }

  @Get()
  @ApiOperation({ summary: '获取购物车' })
  @ApiResponse({
    status: 200,
    description: '返回购物车详情',
    schema: {
      type: 'object',
      properties: {
        items: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              quantity: { type: 'number' },
              product: { type: 'object' },
              sku: { type: 'object' },
            },
          },
        },
      },
    },
  })
  async getCart(@Req() req: any) {
    return this.cartService.getCart(req.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '修改购物车商品数量' })
  async updateQuantity(
    @Param('id') id: string,
    @Body() dto: UpdateCartItemDto,
    @Req() req: any,
  ) {
    return this.cartService.updateQuantity(req.user.id, id, dto.quantity);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除购物车商品' })
  async removeItem(@Param('id') id: string, @Req() req: any) {
    return this.cartService.removeItem(req.user.id, id);
  }

  @Delete()
  @ApiOperation({ summary: '清空购物车' })
  async clearCart(@Req() req: any) {
    await this.cartService.clearCart(req.user.id);
    return { success: true };
  }
}
