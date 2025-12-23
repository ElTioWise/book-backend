import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsEnum, IsInt, Min, Max, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

export enum SearchType {
  TITLE = 'title',
  AUTHOR = 'author',
  ALL = 'all',
}

export class SearchBookByNameDto {
  @ApiProperty({
    example: 'Clean Code',
    description: 'Search query for book title or author name',
  })
  @IsString()
  @IsNotEmpty()
  query: string;

  @ApiProperty({
    example: SearchType.ALL,
    enum: SearchType,
    description: 'Type of search: title, author, or all',
    required: false,
    default: SearchType.ALL,
  })
  @IsOptional()
  @IsEnum(SearchType)
  searchType?: SearchType;

  @ApiProperty({
    example: 10,
    description: 'Maximum number of results to return',
    required: false,
    default: 10,
    minimum: 1,
    maximum: 50,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  @Type(() => Number)
  limit?: number;

  @ApiProperty({
    example: true,
    description: 'Whether to search external APIs (Google Books, OpenLibrary)',
    required: false,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  searchExternal?: boolean;
}
