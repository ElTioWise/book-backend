import {
  Controller,
  Get,
  Post,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { SearchBookByISBNDto } from '../dto/book/search-book-by-isbn.dto';
import { SearchBookByNameDto } from '../dto/book/search-book-by-name.dto';
import { BookResponseDto } from '../dto/book/book-response.dto';
import { SearchBookByISBNUseCase } from '@src/application/use-cases/book/search-book-by-isbn.use-case';
import { SearchBookByNameUseCase } from '@src/application/use-cases/book/search-book-by-name.use-case';
import { Public } from '../decorators/public.decorator';

@ApiTags('books')
@Controller('books')
@UseGuards(ThrottlerGuard)
export class BookController {
  constructor(
    private readonly searchBookByISBNUseCase: SearchBookByISBNUseCase,
    private readonly searchBookByNameUseCase: SearchBookByNameUseCase,
  ) {}

  @Public()
  @Get('search/isbn')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Search book by ISBN',
    description:
      'Search for a book using ISBN-10 or ISBN-13. Searches local database first, then external APIs (Google Books, OpenLibrary) if not found.',
  })
  @ApiResponse({
    status: 200,
    description: 'Book found',
    type: BookResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Book not found' })
  @ApiResponse({ status: 422, description: 'Invalid ISBN format' })
  async searchByISBN(
    @Query() query: SearchBookByISBNDto,
  ): Promise<BookResponseDto | null> {
    const book = await this.searchBookByISBNUseCase.execute({
      isbn: query.isbn,
      saveIfNotExists: query.saveIfNotExists || false,
    });

    if (!book) {
      return null;
    }

    return BookResponseDto.fromEntity(book);
  }

  @Public()
  @Get('search')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Search books by title or author',
    description:
      'Search for books by title, author name, or both. Combines results from local database and external APIs.',
  })
  @ApiResponse({
    status: 200,
    description: 'Books found',
    type: [BookResponseDto],
  })
  async searchByName(
    @Query() query: SearchBookByNameDto,
  ): Promise<BookResponseDto[]> {
    const books = await this.searchBookByNameUseCase.execute({
      query: query.query,
      searchType: query.searchType,
      limit: query.limit || 10,
      searchExternal: query.searchExternal !== false,
    });

    return books.map((book) => BookResponseDto.fromEntity(book));
  }
}
