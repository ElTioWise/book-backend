import { Injectable, Inject, Logger } from '@nestjs/common';
import { Book } from '@src/domain/entities/book.entity';
import type { IBookRepository } from '@src/domain/repositories/book.repository.interface';
import { BOOK_REPOSITORY } from '@src/domain/repositories/book.repository.interface';
import { GoogleBooksService } from '@src/infrastructure/external-services/google-books/google-books.service';
import { OpenLibraryService } from '@src/infrastructure/external-services/open-library/open-library.service';

export interface SearchBookByNameInput {
  query: string;
  searchType?: 'title' | 'author' | 'all';
  limit?: number;
  searchExternal?: boolean;
}

@Injectable()
export class SearchBookByNameUseCase {
  private readonly logger = new Logger(SearchBookByNameUseCase.name);

  constructor(
    @Inject(BOOK_REPOSITORY)
    private readonly bookRepository: IBookRepository,
    private readonly googleBooksService: GoogleBooksService,
    private readonly openLibraryService: OpenLibraryService,
  ) {}

  async execute(input: SearchBookByNameInput): Promise<Book[]> {
    const {
      query,
      searchType = 'all',
      limit = 10,
      searchExternal = true,
    } = input;
    const results: Book[] = [];
    const seenISBNs = new Set<string>();

    // First, search our database
    if (searchType === 'title' || searchType === 'all') {
      const dbBooksByTitle = await this.bookRepository.searchByTitle(
        query,
        limit,
      );
      for (const book of dbBooksByTitle) {
        const isbn = book.isbn13 || book.isbn10;
        if (isbn && !seenISBNs.has(isbn)) {
          results.push(book);
          seenISBNs.add(isbn);
        } else if (!isbn) {
          results.push(book);
        }
      }
    }

    if (searchType === 'author' || searchType === 'all') {
      const dbBooksByAuthor = await this.bookRepository.searchByAuthor(
        query,
        limit,
      );
      for (const book of dbBooksByAuthor) {
        const isbn = book.isbn13 || book.isbn10;
        if (isbn && !seenISBNs.has(isbn)) {
          results.push(book);
          seenISBNs.add(isbn);
        } else if (!isbn) {
          results.push(book);
        }
      }
    }

    // If not enough results and external search is enabled, search external APIs
    if (results.length < limit && searchExternal) {
      this.logger.log(`Searching external APIs for query: ${query}`);

      const externalBooks: Book[] = [];

      // Search Google Books
      if (searchType === 'title' || searchType === 'all') {
        const googleBooksByTitle = await this.googleBooksService.searchByTitle(
          query,
          limit,
        );
        externalBooks.push(...googleBooksByTitle);
      }

      if (searchType === 'author' || searchType === 'all') {
        const googleBooksByAuthor =
          await this.googleBooksService.searchByAuthor(query, limit);
        externalBooks.push(...googleBooksByAuthor);
      }

      // Search OpenLibrary
      if (searchType === 'title' || searchType === 'all') {
        const openLibraryBooksByTitle =
          await this.openLibraryService.searchByTitle(query, limit);
        externalBooks.push(...openLibraryBooksByTitle);
      }

      if (searchType === 'author' || searchType === 'all') {
        const openLibraryBooksByAuthor =
          await this.openLibraryService.searchByAuthor(query, limit);
        externalBooks.push(...openLibraryBooksByAuthor);
      }

      // Deduplicate and add external results
      for (const book of externalBooks) {
        const isbn = book.isbn13 || book.isbn10;
        if (isbn && !seenISBNs.has(isbn)) {
          results.push(book);
          seenISBNs.add(isbn);
        } else if (!isbn && !results.some((r) => r.title === book.title)) {
          results.push(book);
        }

        if (results.length >= limit) break;
      }
    }

    return results.slice(0, limit);
  }
}
