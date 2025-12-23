import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { ListItem, ReadingStatus } from '../../../domain/entities/list-item.entity';
import { IListItemRepository } from '../../../domain/repositories/list-item.repository.interface';

@Injectable()
export class ListItemRepository implements IListItemRepository {
  constructor(
    @InjectRepository(ListItem)
    private readonly repository: Repository<ListItem>,
  ) {}

  async findById(id: string): Promise<ListItem | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['book', 'book.authors'],
    });
  }

  async findByListId(listId: string): Promise<ListItem[]> {
    return this.repository.find({
      where: { listId },
      relations: ['book', 'book.authors'],
      order: { position: 'ASC' },
    });
  }

  async findByBookId(bookId: string): Promise<ListItem[]> {
    return this.repository.find({
      where: { bookId },
      relations: ['list', 'book'],
    });
  }

  async findByListAndBook(listId: string, bookId: string): Promise<ListItem | null> {
    return this.repository.findOne({
      where: { listId, bookId },
      relations: ['book', 'book.authors'],
    });
  }

  async findByUserIdAndStatus(userId: string, status: ReadingStatus): Promise<ListItem[]> {
    return this.repository
      .createQueryBuilder('listItem')
      .leftJoinAndSelect('listItem.book', 'book')
      .leftJoinAndSelect('book.authors', 'authors')
      .leftJoin('listItem.list', 'list')
      .where('list.userId = :userId', { userId })
      .andWhere('listItem.status = :status', { status })
      .orderBy('listItem.updatedAt', 'DESC')
      .getMany();
  }

  async save(item: ListItem): Promise<ListItem> {
    return this.repository.save(item);
  }

  async update(id: string, data: Partial<ListItem>): Promise<ListItem> {
    await this.repository.update(id, data);
    const item = await this.findById(id);
    if (!item) {
      throw new Error('ListItem not found after update');
    }
    return item;
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  async updatePosition(id: string, position: number): Promise<void> {
    await this.repository.update(id, { position });
  }

  async reorderItems(listId: string, itemIds: string[]): Promise<void> {
    // Update positions for each item
    for (let i = 0; i < itemIds.length; i++) {
      await this.repository.update(
        { listId, id: itemIds[i] },
        { position: i },
      );
    }
  }
}
