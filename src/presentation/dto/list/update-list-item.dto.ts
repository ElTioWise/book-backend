import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsEnum, IsInt, Min, IsString, MaxLength } from 'class-validator';
import { ReadingStatus } from '../../../domain/entities/list-item.entity';

export class UpdateListItemDto {
  @ApiProperty({
    example: ReadingStatus.READING,
    enum: ReadingStatus,
    required: false,
  })
  @IsOptional()
  @IsEnum(ReadingStatus)
  status?: ReadingStatus;

  @ApiProperty({
    example: 150,
    description: 'Current page number',
    required: false,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  currentPage?: number;

  @ApiProperty({
    example: 'Really enjoying this book so far',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}
