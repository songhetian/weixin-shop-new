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
import { Idempotent } from '../../common/decorators/idempotent.decorator';

@ApiTags('小程序端 - 支付')
@Controller('store/payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('wechat')
  @UseGuards(CustomerAuthGuard)
  @ApiBearerAuth()
  @Idempotent({
    prefix: 'store-payment-wechat',
    ttl: 300,
    message: '支付请求已受理，请勿重复提交',
    missingKeyMessage: '发起支付需携带幂等请求头 X-Idempotency-Key',
  })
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

  @Post('mock')
  @UseGuards(CustomerAuthGuard)
  @ApiBearerAuth()
  @Idempotent({
    prefix: 'store-payment-mock',
    ttl: 120,
    message: '模拟支付已处理，请勿重复提交',
    missingKeyMessage: '模拟支付需携带幂等请求头 X-Idempotency-Key',
  })
  @ApiOperation({ summary: '模拟支付成功 (开发环境专用)' })
  async mockPay(@Body('orderId') orderId: string, @Req() req: any) {
    return this.paymentService.mockPay(orderId, req.user.id);
  }
}
