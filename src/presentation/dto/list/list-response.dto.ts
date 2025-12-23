import { ApiProperty } from '@nestjs/swagger';
import { BookList } from '../../../domain/entities/book-list.entity';
import { ListItemResponseDto } from './list-item-response.dto';

export class ListResponseDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ example: 'My Reading List' })
  name: string;

  @ApiProperty({ example: 'Books I want to read this year', required: false })
  description?: string;

  @ApiProperty({ example: false })
  isPublic: boolean;

  @ApiProperty({ example: false })
  isDefault: boolean;

  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  userId: string;

  @ApiProperty({ type: [ListItemResponseDto], required: false })
  items?: ListItemResponseDto[];

  @ApiProperty({ example: 5 })
  itemCount: number;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  updatedAt: Date;

  static fromEntity(list: BookList, includeItems: boolean = false): ListResponseDto {
    const dto = new ListResponseDto();
    dto.id = list.id;
    dto.name = list.name;
    dto.description = list.description;
    dto.isPublic = list.isPublic;
    dto.isDefault = list.isDefault;
    dto.userId = list.userId;
    dto.itemCount = list.getItemCount();
    dto.createdAt = list.createdAt;
    dto.updatedAt = list.updatedAt;

    if (includeItems && list.items) {
      dto.items = list.items.map((item) => ListItemResponseDto.fromEntity(item));
    }

    return dto;
  }
}
