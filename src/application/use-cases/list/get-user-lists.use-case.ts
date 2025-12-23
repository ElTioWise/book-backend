import { Injectable, Inject } from '@nestjs/common';
import { BookList } from '../../../domain/entities/book-list.entity';
import type { IBookListRepository } from '../../../domain/repositories/book-list.repository.interface';
import { BOOK_LIST_REPOSITORY } from '../../../domain/repositories/book-list.repository.interface';

export interface GetUserListsInput {
  userId: string;
}

@Injectable()
export class GetUserListsUseCase {
  constructor(
    @Inject(BOOK_LIST_REPOSITORY)
    private readonly listRepository: IBookListRepository,
  ) {}

  async execute(input: GetUserListsInput): Promise<BookList[]> {
    return this.listRepository.findByUserId(input.userId);
  }
}
