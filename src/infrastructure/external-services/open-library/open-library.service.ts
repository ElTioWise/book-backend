import { Injectable, Logger } from '@nestjs/common';
import { Book } from '../../../domain/entities/book.entity';
import { Author } from '../../../domain/entities/author.entity';

interface OpenLibraryBookResponse {
  [key: string]: {
    info_url?: string;
    bib_key?: string;
    preview_url?: string;
    thumbnail_url?: string;
    preview?: string;
    details?: {
      title?: string;
      subtitle?: string;
      authors?: Array<{ name?: string; key?: string }>;
      publishers?: string[];
      publish_date?: string;
      number_of_pages?: number;
      subjects?: string[];
      description?: string | { value: string };
      covers?: number[];
      languages?: Array<{ key: string }>;
    };
  };
}

interface OpenLibrarySearchResponse {
  numFound: number;
  docs: Array<{
    key?: string;
    title?: string;
    subtitle?: string;
    author_name?: string[];
    isbn?: string[];
    publisher?: string[];
    publish_date?: string[];
    number_of_pages_median?: number;
    subject?: string[];
    first_sentence?: string[];
    cover_i?: number;
    language?: string[];
  }>;
}

@Injectable()
export class OpenLibraryService {
  private readonly logger = new Logger(OpenLibraryService.name);
  private readonly baseUrl = 'https://openlibrary.org/api/books';
  private readonly searchUrl = 'https://openlibrary.org/search.json';
  private readonly coverUrl = 'https://covers.openlibrary.org/b/id';

  async searchByISBN(isbn: string): Promise<Book | null> {
    try {
      const url = `${this.baseUrl}?bibkeys=ISBN:${isbn}&format=json&jscmd=details`;
      const response = await fetch(url);

      if (!response.ok) {
        this.logger.error(`OpenLibrary API error: ${response.statusText}`);
        return null;
      }

      const data: OpenLibraryBookResponse = await response.json();
      const bookKey = `ISBN:${isbn}`;

      if (!data[bookKey]) {
        return null;
      }

      return this.mapToBook(data[bookKey], isbn);
    } catch (error) {
      this.logger.error('Error searching OpenLibrary by ISBN:', error);
      return null;
    }
  }

  async searchByTitle(title: string, limit: number = 10): Promise<Book[]> {
    try {
      const url = `${this.searchUrl}?title=${encodeURIComponent(title)}&limit=${limit}`;
      const response = await fetch(url);

      if (!response.ok) {
        this.logger.error(`OpenLibrary search API error: ${response.statusText}`);
        return [];
      }

      const data: OpenLibrarySearchResponse = await response.json();

      if (!data.docs || data.docs.length === 0) {
        return [];
      }

      return data.docs.map((doc) => this.mapSearchResultToBook(doc)).filter((book): book is Book => book !== null);
    } catch (error) {
      this.logger.error('Error searching OpenLibrary by title:', error);
      return [];
    }
  }

  async searchByAuthor(author: string, limit: number = 10): Promise<Book[]> {
    try {
      const url = `${this.searchUrl}?author=${encodeURIComponent(author)}&limit=${limit}`;
      const response = await fetch(url);

      if (!response.ok) {
        this.logger.error(`OpenLibrary search API error: ${response.statusText}`);
        return [];
      }

      const data: OpenLibrarySearchResponse = await response.json();

      if (!data.docs || data.docs.length === 0) {
        return [];
      }

      return data.docs.map((doc) => this.mapSearchResultToBook(doc)).filter((book): book is Book => book !== null);
    } catch (error) {
      this.logger.error('Error searching OpenLibrary by author:', error);
      return [];
    }
  }

  private mapToBook(data: any, isbn: string): Book | null {
    try {
      const details = data.details;
      if (!details) return null;

      const book = new Book();
      book.title = details.title || 'Unknown';
      book.subtitle = details.subtitle;
      book.publisher = details.publishers?.[0];
      book.publishedDate = details.publish_date;
      book.pageCount = details.number_of_pages;
      book.categories = details.subjects?.slice(0, 10);
      book.openLibraryId = data.bib_key;
      book.status = 'pending';

      // Extract description
      if (typeof details.description === 'string') {
        book.description = details.description;
      } else if (details.description?.value) {
        book.description = details.description.value;
      }

      // Set ISBN
      if (isbn.length === 13) {
        book.isbn13 = isbn;
      } else if (isbn.length === 10) {
        book.isbn10 = isbn;
      }

      // Set cover images
      if (details.covers && details.covers.length > 0) {
        const coverId = details.covers[0];
        book.thumbnailUrl = `${this.coverUrl}/${coverId}-M.jpg`;
        book.coverImageUrl = `${this.coverUrl}/${coverId}-L.jpg`;
      }

      // Set language
      if (details.languages && details.languages.length > 0) {
        const langKey = details.languages[0].key;
        book.language = langKey.split('/').pop();
      }

      // Map authors
      if (details.authors && details.authors.length > 0) {
        book.authors = details.authors.map((authorData: any) => {
          const author = new Author();
          author.name = authorData.name || 'Unknown';
          return author;
        });
      } else {
        book.authors = [];
      }

      return book;
    } catch (error) {
      this.logger.error('Error mapping OpenLibrary data to Book entity:', error);
      return null;
    }
  }

  private mapSearchResultToBook(doc: any): Book | null {
    try {
      const book = new Book();
      book.title = doc.title || 'Unknown';
      book.subtitle = doc.subtitle;
      book.publisher = doc.publisher?.[0];
      book.publishedDate = doc.publish_date?.[0];
      book.pageCount = doc.number_of_pages_median;
      book.categories = doc.subject?.slice(0, 10);
      book.openLibraryId = doc.key;
      book.status = 'pending';

      // Extract description from first sentence
      if (doc.first_sentence && doc.first_sentence.length > 0) {
        book.description = doc.first_sentence[0];
      }

      // Set ISBN
      if (doc.isbn && doc.isbn.length > 0) {
        const isbn = doc.isbn[0];
        if (isbn.length === 13) {
          book.isbn13 = isbn;
        } else if (isbn.length === 10) {
          book.isbn10 = isbn;
        }
      }

      // Set cover images
      if (doc.cover_i) {
        book.thumbnailUrl = `${this.coverUrl}/${doc.cover_i}-M.jpg`;
        book.coverImageUrl = `${this.coverUrl}/${doc.cover_i}-L.jpg`;
      }

      // Set language
      if (doc.language && doc.language.length > 0) {
        book.language = doc.language[0];
      }

      // Map authors
      if (doc.author_name && doc.author_name.length > 0) {
        book.authors = doc.author_name.map((authorName: string) => {
          const author = new Author();
          author.name = authorName;
          return author;
        });
      } else {
        book.authors = [];
      }

      return book;
    } catch (error) {
      this.logger.error('Error mapping OpenLibrary search result to Book entity:', error);
      return null;
    }
  }
}
