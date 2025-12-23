import { Injectable, Inject } from '@nestjs/common';
import { BookList } from '../../../domain/entities/book-list.entity';
import type { IBookListRepository } from '../../../domain/repositories/book-list.repository.interface';
import { BOOK_LIST_REPOSITORY } from '../../../domain/repositories/book-list.repository.interface';
import { EntityAlreadyExistsException } from '../../../shared/exceptions';

export interface CreateListInput {
  userId: string;
  name: string;
  description?: string;
  isPublic?: boolean;
  isDefault?: boolean;
}

@Injectable()
export class CreateListUseCase {
  constructor(
    @Inject(BOOK_LIST_REPOSITORY)
    private readonly listRepository: IBookListRepository,
  ) {}

  async execute(input: CreateListInput): Promise<BookList> {
    // Check if list with same name already exists for this user
    const exists = await this.listRepository.existsByName(input.userId, input.name);
    if (exists) {
      throw new EntityAlreadyExistsException('BookList', 'name', input.name);
    }

    // If this is set as default, unset any existing default list
    if (input.isDefault) {
      const existingDefault = await this.listRepository.findDefaultListByUserId(input.userId);
      if (existingDefault) {
        existingDefault.unsetAsDefault();
        await this.listRepository.save(existingDefault);
      }
    }

    const list = new BookList();
    list.userId = input.userId;
    list.name = input.name;
    list.description = input.description;
    list.isPublic = input.isPublic || false;
    list.isDefault = input.isDefault || false;

    return this.listRepository.save(list);
  }
}
