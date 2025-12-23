import { Injectable, Inject } from '@nestjs/common';
import { ListItem, ReadingStatus } from '../../../domain/entities/list-item.entity';
import type { IListItemRepository } from '../../../domain/repositories/list-item.repository.interface';
import { LIST_ITEM_REPOSITORY } from '../../../domain/repositories/list-item.repository.interface';
import { EntityNotFoundException } from '../../../shared/exceptions';

export interface UpdateListItemInput {
  itemId: string;
  status?: ReadingStatus;
  currentPage?: number;
  notes?: string;
}

@Injectable()
export class UpdateListItemUseCase {
  constructor(
    @Inject(LIST_ITEM_REPOSITORY)
    private readonly listItemRepository: IListItemRepository,
  ) {}

  async execute(input: UpdateListItemInput): Promise<ListItem> {
    const item = await this.listItemRepository.findById(input.itemId);
    if (!item) {
      throw new EntityNotFoundException('ListItem', input.itemId);
    }

    // Update status if provided
    if (input.status !== undefined) {
      item.status = input.status;

      // Set dates based on status
      if (input.status === ReadingStatus.READING && !item.startedAt) {
        item.startedAt = new Date();
      } else if (input.status === ReadingStatus.READ) {
        item.finishedAt = new Date();
        if (item.book?.pageCount) {
          item.currentPage = item.book.pageCount;
        }
      } else if (input.status === ReadingStatus.DID_NOT_FINISH) {
        item.finishedAt = new Date();
      }
    }

    // Update progress
    if (input.currentPage !== undefined) {
      item.currentPage = input.currentPage;
      if (item.status === ReadingStatus.WANT_TO_READ) {
        item.markAsReading();
      }
    }

    // Update notes
    if (input.notes !== undefined) {
      item.notes = input.notes;
    }

    return this.listItemRepository.save(item);
  }
}
