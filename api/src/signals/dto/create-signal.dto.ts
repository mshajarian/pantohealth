import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateSignalDto {
  @ApiProperty() @IsString() @IsNotEmpty()
  deviceId!: string;

  @ApiProperty({ example: new Date().toISOString() })
  @IsDateString()
  time!: string;

  @ApiProperty() @IsInt() @Min(0)
  dataLength!: number;

  @ApiProperty({ required: false }) @IsOptional() @IsInt() @Min(0)
  dataVolume?: number;

  @ApiProperty({ required: false }) @IsOptional() @IsNumber()
  minSpeed?: number;

  @ApiProperty({ required: false }) @IsOptional() @IsNumber()
  maxSpeed?: number;

  @ApiProperty({ required: false }) @IsOptional() @IsNumber()
  avgSpeed?: number;
}
