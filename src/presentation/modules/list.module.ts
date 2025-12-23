import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ListController } from '../controllers/list.controller';
import { CreateListUseCase } from '../../application/use-cases/list/create-list.use-case';
import { AddBookToListUseCase } from '../../application/use-cases/list/add-book-to-list.use-case';
import { UpdateListItemUseCase } from '../../application/use-cases/list/update-list-item.use-case';
import { RemoveBookFromListUseCase } from '../../application/use-cases/list/remove-book-from-list.use-case';
import { GetUserListsUseCase } from '../../application/use-cases/list/get-user-lists.use-case';
import { BookList } from '../../domain/entities/book-list.entity';
import { ListItem } from '../../domain/entities/list-item.entity';
import { Book } from '../../domain/entities/book.entity';
import { BookListRepository } from '../../infrastructure/database/repositories/book-list.repository';
import { ListItemRepository } from '../../infrastructure/database/repositories/list-item.repository';
import { BOOK_LIST_REPOSITORY } from '../../domain/repositories/book-list.repository.interface';
import { LIST_ITEM_REPOSITORY } from '../../domain/repositories/list-item.repository.interface';
import { BookModule } from './book.module';

@Module({
  imports: [TypeOrmModule.forFeature([BookList, ListItem, Book]), BookModule],
  controllers: [ListController],
  providers: [
    // Use Cases
    CreateListUseCase,
    AddBookToListUseCase,
    UpdateListItemUseCase,
    RemoveBookFromListUseCase,
    GetUserListsUseCase,

    // Repositories
    {
      provide: BOOK_LIST_REPOSITORY,
      useClass: BookListRepository,
    },
    {
      provide: LIST_ITEM_REPOSITORY,
      useClass: ListItemRepository,
    },
  ],
  exports: [BOOK_LIST_REPOSITORY, LIST_ITEM_REPOSITORY],
})
export class ListModule {}
