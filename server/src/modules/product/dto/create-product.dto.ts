import { IsString, IsNumber, IsOptional, IsArray, IsEnum, IsBoolean, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateSkuDto {
  @IsString()
  name: string;

  @IsArray()
  attributes: any;

  @IsNumber()
  price: number;

  @IsNumber()
  stock: number;

  @IsString()
  sku: string;
}

export class CreateProductDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  thumbnail?: string;

  @IsOptional()
  @IsArray()
  images?: string[];

  @IsNumber()
  price: number;

  @IsOptional()
  @IsNumber()
  originalPrice?: number;

  @IsString()
  categoryId: string;

  @IsOptional()
  @IsArray()
  tags?: string[];

  @IsOptional()
  @IsEnum(['all', 'internal', 'external'])
  visibility?: string = 'all';

  @IsOptional()
  @IsEnum(['draft', 'active', 'inactive'])
  status?: string = 'draft';

  @IsOptional()
  @IsNumber()
  stockAlert?: number = 10;

  @IsOptional()
  @IsNumber()
  limitPerOrder?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateSkuDto)
  skus?: CreateSkuDto[];
}
