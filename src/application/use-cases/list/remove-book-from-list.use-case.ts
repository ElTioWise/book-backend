import { Injectable, Inject } from '@nestjs/common';
import type { IListItemRepository } from '../../../domain/repositories/list-item.repository.interface';
import { LIST_ITEM_REPOSITORY } from '../../../domain/repositories/list-item.repository.interface';
import { EntityNotFoundException } from '../../../shared/exceptions';

export interface RemoveBookFromListInput {
  itemId: string;
}

@Injectable()
export class RemoveBookFromListUseCase {
  constructor(
    @Inject(LIST_ITEM_REPOSITORY)
    private readonly listItemRepository: IListItemRepository,
  ) {}

  async execute(input: RemoveBookFromListInput): Promise<void> {
    const item = await this.listItemRepository.findById(input.itemId);
    if (!item) {
      throw new EntityNotFoundException('ListItem', input.itemId);
    }

    await this.listItemRepository.delete(input.itemId);
  }
}
