import { Book } from '../entities/book.entity';

export interface IBookRepository {
  findById(id: string): Promise<Book | null>;
  findByISBN10(isbn10: string): Promise<Book | null>;
  findByISBN13(isbn13: string): Promise<Book | null>;
  findByISBN(isbn: string): Promise<Book | null>;
  findByGoogleBooksId(googleBooksId: string): Promise<Book | null>;
  findByOpenLibraryId(openLibraryId: string): Promise<Book | null>;
  searchByTitle(title: string, limit?: number): Promise<Book[]>;
  searchByAuthor(authorName: string, limit?: number): Promise<Book[]>;
  findAll(page: number, limit: number): Promise<{ books: Book[]; total: number }>;
  findByStatus(
    status: 'pending' | 'approved' | 'rejected',
    page: number,
    limit: number,
  ): Promise<{ books: Book[]; total: number }>;
  save(book: Book): Promise<Book>;
  update(id: string, data: Partial<Book>): Promise<Book>;
  delete(id: string): Promise<void>;
  existsByISBN10(isbn10: string): Promise<boolean>;
  existsByISBN13(isbn13: string): Promise<boolean>;
}

export const BOOK_REPOSITORY = Symbol('BOOK_REPOSITORY');
