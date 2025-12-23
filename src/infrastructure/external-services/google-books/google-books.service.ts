import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Book } from '../../../domain/entities/book.entity';
import { Author } from '../../../domain/entities/author.entity';

interface GoogleBooksVolumeInfo {
  title: string;
  subtitle?: string;
  authors?: string[];
  publisher?: string;
  publishedDate?: string;
  description?: string;
  industryIdentifiers?: Array<{ type: string; identifier: string }>;
  pageCount?: number;
  categories?: string[];
  averageRating?: number;
  ratingsCount?: number;
  imageLinks?: {
    thumbnail?: string;
    smallThumbnail?: string;
  };
  language?: string;
}

interface GoogleBooksVolume {
  id: string;
  volumeInfo: GoogleBooksVolumeInfo;
}

interface GoogleBooksResponse {
  items?: GoogleBooksVolume[];
  totalItems: number;
}

@Injectable()
export class GoogleBooksService {
  private readonly logger = new Logger(GoogleBooksService.name);
  private readonly apiKey: string;
  private readonly baseUrl = 'https://www.googleapis.com/books/v1/volumes';

  constructor(private readonly configService: ConfigService) {
    this.apiKey = this.configService.get<string>('GOOGLE_BOOKS_API_KEY') || '';
  }

  async searchByISBN(isbn: string): Promise<Book | null> {
    try {
      const url = `${this.baseUrl}?q=isbn:${isbn}${this.apiKey ? `&key=${this.apiKey}` : ''}`;
      const response = await fetch(url);

      if (!response.ok) {
        this.logger.error(`Google Books API error: ${response.statusText}`);
        return null;
      }

      const data: GoogleBooksResponse = await response.json();

      if (!data.items || data.items.length === 0) {
        return null;
      }

      return this.mapToBook(data.items[0]);
    } catch (error) {
      this.logger.error('Error searching Google Books by ISBN:', error);
      return null;
    }
  }

  async searchByTitle(title: string, maxResults: number = 10): Promise<Book[]> {
    try {
      const url = `${this.baseUrl}?q=${encodeURIComponent(title)}&maxResults=${maxResults}${this.apiKey ? `&key=${this.apiKey}` : ''}`;
      const response = await fetch(url);

      if (!response.ok) {
        this.logger.error(`Google Books API error: ${response.statusText}`);
        return [];
      }

      const data: GoogleBooksResponse = await response.json();

      if (!data.items || data.items.length === 0) {
        return [];
      }

      return data.items.map((item) => this.mapToBook(item)).filter((book): book is Book => book !== null);
    } catch (error) {
      this.logger.error('Error searching Google Books by title:', error);
      return [];
    }
  }

  async searchByAuthor(author: string, maxResults: number = 10): Promise<Book[]> {
    try {
      const url = `${this.baseUrl}?q=inauthor:${encodeURIComponent(author)}&maxResults=${maxResults}${this.apiKey ? `&key=${this.apiKey}` : ''}`;
      const response = await fetch(url);

      if (!response.ok) {
        this.logger.error(`Google Books API error: ${response.statusText}`);
        return [];
      }

      const data: GoogleBooksResponse = await response.json();

      if (!data.items || data.items.length === 0) {
        return [];
      }

      return data.items.map((item) => this.mapToBook(item)).filter((book): book is Book => book !== null);
    } catch (error) {
      this.logger.error('Error searching Google Books by author:', error);
      return [];
    }
  }

  private mapToBook(volume: GoogleBooksVolume): Book | null {
    try {
      const info = volume.volumeInfo;

      const book = new Book();
      book.title = info.title;
      book.subtitle = info.subtitle;
      book.description = info.description;
      book.publisher = info.publisher;
      book.publishedDate = info.publishedDate;
      book.pageCount = info.pageCount;
      book.categories = info.categories;
      book.language = info.language;
      book.thumbnailUrl = info.imageLinks?.thumbnail;
      book.coverImageUrl = info.imageLinks?.thumbnail?.replace('zoom=1', 'zoom=2');
      book.averageRating = info.averageRating || 0;
      book.ratingsCount = info.ratingsCount || 0;
      book.googleBooksId = volume.id;
      book.status = 'pending';

      // Extract ISBN
      if (info.industryIdentifiers) {
        for (const identifier of info.industryIdentifiers) {
          if (identifier.type === 'ISBN_13') {
            book.isbn13 = identifier.identifier;
          } else if (identifier.type === 'ISBN_10') {
            book.isbn10 = identifier.identifier;
          }
        }
      }

      // Map authors
      if (info.authors && info.authors.length > 0) {
        book.authors = info.authors.map((authorName) => {
          const author = new Author();
          author.name = authorName;
          return author;
        });
      } else {
        book.authors = [];
      }

      return book;
    } catch (error) {
      this.logger.error('Error mapping Google Books volume to Book entity:', error);
      return null;
    }
  }
}
