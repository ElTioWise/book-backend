import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsEnum, MaxLength } from 'class-validator';
import { ReadingStatus } from '../../../domain/entities/list-item.entity';

export class AddBookToListDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsString()
  @IsNotEmpty()
  bookId: string;

  @ApiProperty({
    example: ReadingStatus.WANT_TO_READ,
    enum: ReadingStatus,
    required: false,
    default: ReadingStatus.WANT_TO_READ,
  })
  @IsOptional()
  @IsEnum(ReadingStatus)
  status?: ReadingStatus;

  @ApiProperty({
    example: 'Looking forward to reading this',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}
