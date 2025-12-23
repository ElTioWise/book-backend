import { ApiProperty } from '@nestjs/swagger';
import { Book } from '../../../domain/entities/book.entity';
import { AuthorResponseDto } from './author-response.dto';

export class BookResponseDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ example: '0132350882', required: false })
  isbn10?: string;

  @ApiProperty({ example: '9780132350884', required: false })
  isbn13?: string;

  @ApiProperty({ example: 'Clean Code' })
  title: string;

  @ApiProperty({ example: 'A Handbook of Agile Software Craftsmanship', required: false })
  subtitle?: string;

  @ApiProperty({ type: [AuthorResponseDto] })
  authors: AuthorResponseDto[];

  @ApiProperty({
    example: 'Even bad code can function. But if code is not clean, it can bring a development organization to its knees.',
    required: false,
  })
  description?: string;

  @ApiProperty({ example: 'Prentice Hall', required: false })
  publisher?: string;

  @ApiProperty({ example: '2008-08-01', required: false })
  publishedDate?: string;

  @ApiProperty({ example: 464, required: false })
  pageCount?: number;

  @ApiProperty({ example: ['Computers', 'Programming'], required: false })
  categories?: string[];

  @ApiProperty({ example: 'en', required: false })
  language?: string;

  @ApiProperty({ example: 'https://example.com/thumbnail.jpg', required: false })
  thumbnailUrl?: string;

  @ApiProperty({ example: 'https://example.com/cover.jpg', required: false })
  coverImageUrl?: string;

  @ApiProperty({ example: 4.5 })
  averageRating: number;

  @ApiProperty({ example: 1234 })
  ratingsCount: number;

  @ApiProperty({ example: 'approved', enum: ['pending', 'approved', 'rejected'] })
  status: string;

  @ApiProperty({ example: 'abc123xyz', required: false })
  googleBooksId?: string;

  @ApiProperty({ example: '/works/OL123456W', required: false })
  openLibraryId?: string;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  updatedAt: Date;

  static fromEntity(book: Book): BookResponseDto {
    const dto = new BookResponseDto();
    dto.id = book.id;
    dto.isbn10 = book.isbn10;
    dto.isbn13 = book.isbn13;
    dto.title = book.title;
    dto.subtitle = book.subtitle;
    dto.authors = book.authors?.map((author) => AuthorResponseDto.fromEntity(author)) || [];
    dto.description = book.description;
    dto.publisher = book.publisher;
    dto.publishedDate = book.publishedDate;
    dto.pageCount = book.pageCount;
    dto.categories = book.categories;
    dto.language = book.language;
    dto.thumbnailUrl = book.thumbnailUrl;
    dto.coverImageUrl = book.coverImageUrl;
    dto.averageRating = book.averageRating;
    dto.ratingsCount = book.ratingsCount;
    dto.status = book.status;
    dto.googleBooksId = book.googleBooksId;
    dto.openLibraryId = book.openLibraryId;
    dto.createdAt = book.createdAt;
    dto.updatedAt = book.updatedAt;
    return dto;
  }
}
