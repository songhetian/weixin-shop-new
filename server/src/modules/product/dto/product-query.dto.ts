import { IsOptional, IsString, IsInt, IsEnum, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class ProductQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  skip?: number = 0;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  take?: number = 10;

  @IsOptional()
  @IsString()
  categoryId?: string;

  @IsOptional()
  @IsEnum(['draft', 'active', 'inactive'])
  status?: string;

  @IsOptional()
  @IsEnum(['all', 'internal', 'external'])
  visibility?: string;

  @IsOptional()
  @IsString()
  search?: string;
}
