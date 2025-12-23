import { Injectable, Inject, Logger } from '@nestjs/common';
import { Book } from '@src/domain/entities/book.entity';
import type { IBookRepository } from '@src/domain/repositories/book.repository.interface';
import { BOOK_REPOSITORY } from '@src/domain/repositories/book.repository.interface';
import { GoogleBooksService } from '@src/infrastructure/external-services/google-books/google-books.service';
import { OpenLibraryService } from '@src/infrastructure/external-services/open-library/open-library.service';
import { ISBN } from '@src/domain/value-objects/isbn.vo';

export interface SearchBookByISBNInput {
  isbn: string;
  saveIfNotExists?: boolean;
}

@Injectable()
export class SearchBookByISBNUseCase {
  private readonly logger = new Logger(SearchBookByISBNUseCase.name);

  constructor(
    @Inject(BOOK_REPOSITORY)
    private readonly bookRepository: IBookRepository,
    private readonly googleBooksService: GoogleBooksService,
    private readonly openLibraryService: OpenLibraryService,
  ) {}

  async execute(input: SearchBookByISBNInput): Promise<Book | null> {
    // Validate ISBN format
    const isbnVO = ISBN.create(input.isbn);
    const cleanISBN = isbnVO.getValue();

    // First, check if book exists in our database
    const existingBook = await this.bookRepository.findByISBN(cleanISBN);
    if (existingBook) {
      this.logger.log(`Book found in database with ISBN: ${cleanISBN}`);
      return existingBook;
    }

    // If not in database, search external APIs
    this.logger.log(
      `Book not found in database, searching external APIs for ISBN: ${cleanISBN}`,
    );

    // Try Google Books API first
    let book = await this.googleBooksService.searchByISBN(cleanISBN);

    // If not found, try OpenLibrary
    if (!book) {
      this.logger.log('Book not found in Google Books, trying OpenLibrary');
      book = await this.openLibraryService.searchByISBN(cleanISBN);
    }

    // If book found and saveIfNotExists is true, save to database
    if (book && input.saveIfNotExists) {
      this.logger.log('Saving book to database');
      book = await this.bookRepository.save(book);
    }

    return book;
  }
}
