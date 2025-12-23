import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Book } from '../../../domain/entities/book.entity';
import { IBookRepository } from '../../../domain/repositories/book.repository.interface';

@Injectable()
export class BookRepository implements IBookRepository {
  constructor(
    @InjectRepository(Book)
    private readonly repository: Repository<Book>,
  ) {}

  async findById(id: string): Promise<Book | null> {
    return this.repository.findOne({ where: { id }, relations: ['authors'] });
  }

  async findByISBN10(isbn10: string): Promise<Book | null> {
    return this.repository.findOne({ where: { isbn10 }, relations: ['authors'] });
  }

  async findByISBN13(isbn13: string): Promise<Book | null> {
    return this.repository.findOne({ where: { isbn13 }, relations: ['authors'] });
  }

  async findByISBN(isbn: string): Promise<Book | null> {
    // Try both ISBN-10 and ISBN-13
    const book = await this.findByISBN13(isbn);
    if (book) return book;
    return this.findByISBN10(isbn);
  }

  async findByGoogleBooksId(googleBooksId: string): Promise<Book | null> {
    return this.repository.findOne({ where: { googleBooksId }, relations: ['authors'] });
  }

  async findByOpenLibraryId(openLibraryId: string): Promise<Book | null> {
    return this.repository.findOne({ where: { openLibraryId }, relations: ['authors'] });
  }

  async searchByTitle(title: string, limit: number = 10): Promise<Book[]> {
    return this.repository.find({
      where: { title: ILike(`%${title}%`) },
      relations: ['authors'],
      take: limit,
      order: { createdAt: 'DESC' },
    });
  }

  async searchByAuthor(authorName: string, limit: number = 10): Promise<Book[]> {
    return this.repository
      .createQueryBuilder('book')
      .leftJoinAndSelect('book.authors', 'author')
      .where('LOWER(author.name) LIKE LOWER(:name)', { name: `%${authorName}%` })
      .take(limit)
      .orderBy('book.createdAt', 'DESC')
      .getMany();
  }

  async findAll(page: number = 1, limit: number = 10): Promise<{ books: Book[]; total: number }> {
    const [books, total] = await this.repository.findAndCount({
      relations: ['authors'],
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });
    return { books, total };
  }

  async findByStatus(
    status: 'pending' | 'approved' | 'rejected',
    page: number = 1,
    limit: number = 10,
  ): Promise<{ books: Book[]; total: number }> {
    const [books, total] = await this.repository.findAndCount({
      where: { status },
      relations: ['authors'],
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });
    return { books, total };
  }

  async save(book: Book): Promise<Book> {
    return this.repository.save(book);
  }

  async update(id: string, data: Partial<Book>): Promise<Book> {
    await this.repository.update(id, data);
    const book = await this.findById(id);
    if (!book) {
      throw new Error('Book not found after update');
    }
    return book;
  }

  async delete(id: string): Promise<void> {
    await this.repository.softDelete(id);
  }

  async existsByISBN10(isbn10: string): Promise<boolean> {
    const count = await this.repository.count({ where: { isbn10 } });
    return count > 0;
  }

  async existsByISBN13(isbn13: string): Promise<boolean> {
    const count = await this.repository.count({ where: { isbn13 } });
    return count > 0;
  }
}
