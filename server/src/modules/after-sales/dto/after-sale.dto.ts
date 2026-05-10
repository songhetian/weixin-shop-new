import { IsString, IsEnum, IsArray, IsNumber } from 'class-validator';

export class CreateAfterSaleDto {
  @IsString()
  orderId: string;

  @IsEnum(['refund_only', 'return_refund'])
  type: string;

  @IsString()
  reason: string;

  @IsString()
  description: string;

  @IsArray()
  images: string[];

  @IsNumber()
  refundAmount: number;
}
