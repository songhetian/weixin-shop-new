import {
  IsString,
  IsEnum,
  IsArray,
  IsNumber,
  IsOptional,
  Min,
  IsInt,
  ValidateNested,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';

export class ReturnLineDto {
  @IsString()
  orderItemId: string;

  @IsInt()
  @Min(1)
  quantity: number;
}

export class CreateAfterSaleDto {
  @IsString()
  orderId: string;

  @IsEnum(['refund_only', 'return_refund'])
  type: string;

  @IsString()
  reason: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  images?: string[];

  /** 部分退款金额（与微信部分退款金额一致） */
  @IsNumber()
  @Min(0.01)
  refundAmount: number;

  /**
   * 退货退款时：指定退哪些行、各几件；不传表示整单剩余可退数量一次退完
   */
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ReturnLineDto)
  returnLines?: ReturnLineDto[];
}

export class UpdateReturnLogisticsDto {
  @IsString()
  returnTrackingNo: string;

  @IsOptional()
  @IsString()
  returnExpressId?: string;
}
