import { ListItem, ReadingStatus } from '../entities/list-item.entity';

export interface IListItemRepository {
  findById(id: string): Promise<ListItem | null>;
  findByListId(listId: string): Promise<ListItem[]>;
  findByBookId(bookId: string): Promise<ListItem[]>;
  findByListAndBook(listId: string, bookId: string): Promise<ListItem | null>;
  findByUserIdAndStatus(userId: string, status: ReadingStatus): Promise<ListItem[]>;
  save(item: ListItem): Promise<ListItem>;
  update(id: string, data: Partial<ListItem>): Promise<ListItem>;
  delete(id: string): Promise<void>;
  updatePosition(id: string, position: number): Promise<void>;
  reorderItems(listId: string, itemIds: string[]): Promise<void>;
}

export const LIST_ITEM_REPOSITORY = Symbol('LIST_ITEM_REPOSITORY');
