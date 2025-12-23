import { Injectable, Inject } from '@nestjs/common';
import { ListItem, ReadingStatus } from '@src/domain/entities/list-item.entity';
import type { IListItemRepository } from '@src/domain/repositories/list-item.repository.interface';
import { LIST_ITEM_REPOSITORY } from '@src/domain/repositories/list-item.repository.interface';
import type { IBookListRepository } from '@src/domain/repositories/book-list.repository.interface';
import { BOOK_LIST_REPOSITORY } from '@src/domain/repositories/book-list.repository.interface';
import type { IBookRepository } from '@src/domain/repositories/book.repository.interface';
import { BOOK_REPOSITORY } from '@src/domain/repositories/book.repository.interface';
import {
  EntityNotFoundException,
  EntityAlreadyExistsException,
} from '@src/shared/exceptions';

export interface AddBookToListInput {
  listId: string;
  bookId: string;
  status?: ReadingStatus;
  notes?: string;
}

@Injectable()
export class AddBookToListUseCase {
  constructor(
    @Inject(LIST_ITEM_REPOSITORY)
    private readonly listItemRepository: IListItemRepository,
    @Inject(BOOK_LIST_REPOSITORY)
    private readonly listRepository: IBookListRepository,
    @Inject(BOOK_REPOSITORY)
    private readonly bookRepository: IBookRepository,
  ) {}

  async execute(input: AddBookToListInput): Promise<ListItem> {
    // Verify list exists
    const list = await this.listRepository.findById(input.listId);
    if (!list) {
      throw new EntityNotFoundException('BookList', input.listId);
    }

    // Verify book exists
    const book = await this.bookRepository.findById(input.bookId);
    if (!book) {
      throw new EntityNotFoundException('Book', input.bookId);
    }

    // Check if book already in list
    const existing = await this.listItemRepository.findByListAndBook(
      input.listId,
      input.bookId,
    );
    if (existing) {
      throw new EntityAlreadyExistsException('ListItem', 'book', input.bookId);
    }

    // Get current items count for position
    const existingItems = await this.listItemRepository.findByListId(
      input.listId,
    );
    const position = existingItems.length;

    const listItem = new ListItem();
    listItem.listId = input.listId;
    listItem.bookId = input.bookId;
    listItem.status = input.status || ReadingStatus.WANT_TO_READ;
    listItem.notes = input.notes;
    listItem.position = position;

    return this.listItemRepository.save(listItem);
  }
}
