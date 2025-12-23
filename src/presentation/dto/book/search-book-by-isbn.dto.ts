import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';

export class SearchBookByISBNDto {
  @ApiProperty({
    example: '9780134685991',
    description: 'ISBN-10 or ISBN-13 number (with or without hyphens)',
  })
  @IsString()
  @IsNotEmpty()
  isbn: string;

  @ApiProperty({
    example: true,
    description: 'Whether to save the book to database if found in external APIs',
    required: false,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  saveIfNotExists?: boolean;
}
