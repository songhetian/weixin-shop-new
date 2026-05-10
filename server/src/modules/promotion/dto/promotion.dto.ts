import { IsString, IsArray, IsOptional, ValidateNested, IsInt, Min, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

export class PromotionItemDto {
  @IsString()
  productId: string;

  @IsString()
  categoryId: string;

  @IsNumber()
  price: number;

  @IsInt()
  @Min(1)
  quantity: number;
}

export class CalculatePromotionDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PromotionItemDto)
  items: PromotionItemDto[];

  @IsOptional()
  @IsString()
  customerCouponId?: string;
}
