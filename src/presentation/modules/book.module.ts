import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { BookController } from '../controllers/book.controller';
import { SearchBookByISBNUseCase } from '../../application/use-cases/book/search-book-by-isbn.use-case';
import { SearchBookByNameUseCase } from '../../application/use-cases/book/search-book-by-name.use-case';
import { Book } from '../../domain/entities/book.entity';
import { Author } from '../../domain/entities/author.entity';
import { BookRepository } from '../../infrastructure/database/repositories/book.repository';
import { AuthorRepository } from '../../infrastructure/database/repositories/author.repository';
import { BOOK_REPOSITORY } from '../../domain/repositories/book.repository.interface';
import { AUTHOR_REPOSITORY } from '../../domain/repositories/author.repository.interface';
import { GoogleBooksService } from '../../infrastructure/external-services/google-books/google-books.service';
import { OpenLibraryService } from '../../infrastructure/external-services/open-library/open-library.service';

@Module({
  imports: [TypeOrmModule.forFeature([Book, Author]), ConfigModule],
  controllers: [BookController],
  providers: [
    // Use Cases
    SearchBookByISBNUseCase,
    SearchBookByNameUseCase,

    // External Services
    GoogleBooksService,
    OpenLibraryService,

    // Repositories
    {
      provide: BOOK_REPOSITORY,
      useClass: BookRepository,
    },
    {
      provide: AUTHOR_REPOSITORY,
      useClass: AuthorRepository,
    },
  ],
  exports: [BOOK_REPOSITORY, AUTHOR_REPOSITORY, GoogleBooksService, OpenLibraryService],
})
export class BookModule {}
