import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BookList } from '../../../domain/entities/book-list.entity';
import { IBookListRepository } from '../../../domain/repositories/book-list.repository.interface';

@Injectable()
export class BookListRepository implements IBookListRepository {
  constructor(
    @InjectRepository(BookList)
    private readonly repository: Repository<BookList>,
  ) {}

  async findById(id: string): Promise<BookList | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByIdWithItems(id: string): Promise<BookList | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['items', 'items.book', 'items.book.authors'],
      order: {
        items: {
          position: 'ASC',
        },
      },
    });
  }

  async findByUserId(userId: string): Promise<BookList[]> {
    return this.repository.find({
      where: { userId },
      relations: ['items'],
      order: { createdAt: 'DESC' },
    });
  }

  async findPublicLists(
    page: number = 1,
    limit: number = 10,
  ): Promise<{ lists: BookList[]; total: number }> {
    const [lists, total] = await this.repository.findAndCount({
      where: { isPublic: true },
      relations: ['user', 'items'],
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });
    return { lists, total };
  }

  async findDefaultListByUserId(userId: string): Promise<BookList | null> {
    return this.repository.findOne({
      where: { userId, isDefault: true },
      relations: ['items'],
    });
  }

  async save(list: BookList): Promise<BookList> {
    return this.repository.save(list);
  }

  async update(id: string, data: Partial<BookList>): Promise<BookList> {
    await this.repository.update(id, data);
    const list = await this.findById(id);
    if (!list) {
      throw new Error('BookList not found after update');
    }
    return list;
  }

  async delete(id: string): Promise<void> {
    await this.repository.softDelete(id);
  }

  async existsByName(userId: string, name: string): Promise<boolean> {
    const count = await this.repository.count({
      where: { userId, name },
    });
    return count > 0;
  }
}
