import {
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
  HttpCode,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentService } from './payment.service';
import { CustomerAuthGuard } from '../auth/guards/customer-auth.guard';

@ApiTags('小程序端 - 支付')
@Controller('store/payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('wechat')
  @UseGuards(CustomerAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '发起微信支付' })
  async createWechatPayment(@Body('orderId') orderId: string, @Req() req: any) {
    return this.paymentService.createPayment(orderId, req.user.id);
  }

  @Post('wechat/callback')
  @HttpCode(200)
  @ApiOperation({ summary: '微信支付回调' })
  async wechatCallback(@Body() notifyData: any) {
    return this.paymentService.handleWechatCallback(notifyData);
  }
}
