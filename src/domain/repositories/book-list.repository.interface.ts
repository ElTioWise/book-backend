import { BookList } from '../entities/book-list.entity';

export interface IBookListRepository {
  findById(id: string): Promise<BookList | null>;
  findByIdWithItems(id: string): Promise<BookList | null>;
  findByUserId(userId: string): Promise<BookList[]>;
  findPublicLists(
    page: number,
    limit: number,
  ): Promise<{ lists: BookList[]; total: number }>;
  findDefaultListByUserId(userId: string): Promise<BookList | null>;
  save(list: BookList): Promise<BookList>;
  update(id: string, data: Partial<BookList>): Promise<BookList>;
  delete(id: string): Promise<void>;
  existsByName(userId: string, name: string): Promise<boolean>;
}

export const BOOK_LIST_REPOSITORY = Symbol('BOOK_LIST_REPOSITORY');
