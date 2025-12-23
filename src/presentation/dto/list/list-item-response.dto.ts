import { ApiProperty } from '@nestjs/swagger';
import { ListItem, ReadingStatus } from '../../../domain/entities/list-item.entity';
import { BookResponseDto } from '../book/book-response.dto';

export class ListItemResponseDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ type: BookResponseDto })
  book: BookResponseDto;

  @ApiProperty({ example: ReadingStatus.READING, enum: ReadingStatus })
  status: ReadingStatus;

  @ApiProperty({ example: 150, required: false })
  currentPage?: number;

  @ApiProperty({ example: 0 })
  position: number;

  @ApiProperty({ example: 'Great book so far', required: false })
  notes?: string;

  @ApiProperty({ example: '2024-01-01', required: false })
  startedAt?: Date;

  @ApiProperty({ example: '2024-01-15', required: false })
  finishedAt?: Date;

  @ApiProperty({ example: 45 })
  progress: number;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  updatedAt: Date;

  static fromEntity(item: ListItem): ListItemResponseDto {
    const dto = new ListItemResponseDto();
    dto.id = item.id;
    dto.book = BookResponseDto.fromEntity(item.book);
    dto.status = item.status;
    dto.currentPage = item.currentPage;
    dto.position = item.position;
    dto.notes = item.notes;
    dto.startedAt = item.startedAt;
    dto.finishedAt = item.finishedAt;
    dto.progress = item.getProgress();
    dto.createdAt = item.createdAt;
    dto.updatedAt = item.updatedAt;
    return dto;
  }
}
