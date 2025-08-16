import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNumber, IsOptional, IsString, IsDateString, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class QuerySignalDto {
  @ApiPropertyOptional() @IsOptional() @IsString()
  deviceId?: string;

  @ApiPropertyOptional({ description: 'ISO date' }) @IsOptional() @IsDateString()
  from?: string;

  @ApiPropertyOptional({ description: 'ISO date' }) @IsOptional() @IsDateString()
  to?: string;

  @ApiPropertyOptional() @IsOptional() @IsNumber()
  minSpeed?: number;

  @ApiPropertyOptional() @IsOptional() @IsNumber()
  maxSpeed?: number;

  @ApiPropertyOptional({ default: 20 }) @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  limit?: number = 20;

  @ApiPropertyOptional({ default: 0 }) @IsOptional() @Type(() => Number) @IsInt() @Min(0)
  offset?: number = 0;
}
