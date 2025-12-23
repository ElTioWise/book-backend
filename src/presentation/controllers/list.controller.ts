import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { CreateListDto } from '../dto/list/create-list.dto';
import { AddBookToListDto } from '../dto/list/add-book-to-list.dto';
import { UpdateListItemDto } from '../dto/list/update-list-item.dto';
import { ListResponseDto } from '../dto/list/list-response.dto';
import { ListItemResponseDto } from '../dto/list/list-item-response.dto';
import { CreateListUseCase } from '@src/application/use-cases/list/create-list.use-case';
import { AddBookToListUseCase } from '@src/application/use-cases/list/add-book-to-list.use-case';
import { UpdateListItemUseCase } from '@src/application/use-cases/list/update-list-item.use-case';
import { RemoveBookFromListUseCase } from '@src/application/use-cases/list/remove-book-from-list.use-case';
import { GetUserListsUseCase } from '@src/application/use-cases/list/get-user-lists.use-case';
import { CurrentUser } from '../decorators/current-user.decorator';
import { User } from '@src/domain/entities/user.entity';
import { Inject } from '@nestjs/common';
import type { IBookListRepository } from '@src/domain/repositories/book-list.repository.interface';
import { BOOK_LIST_REPOSITORY } from '@src/domain/repositories/book-list.repository.interface';

@ApiTags('lists')
@Controller('lists')
@UseGuards(ThrottlerGuard)
@ApiBearerAuth()
export class ListController {
  constructor(
    private readonly createListUseCase: CreateListUseCase,
    private readonly addBookToListUseCase: AddBookToListUseCase,
    private readonly updateListItemUseCase: UpdateListItemUseCase,
    private readonly removeBookFromListUseCase: RemoveBookFromListUseCase,
    private readonly getUserListsUseCase: GetUserListsUseCase,
    @Inject(BOOK_LIST_REPOSITORY)
    private readonly listRepository: IBookListRepository,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new reading list' })
  @ApiResponse({
    status: 201,
    description: 'List created successfully',
    type: ListResponseDto,
  })
  async createList(
    @CurrentUser() user: User,
    @Body() dto: CreateListDto,
  ): Promise<ListResponseDto> {
    const list = await this.createListUseCase.execute({
      userId: user.id,
      name: dto.name,
      description: dto.description,
      isPublic: dto.isPublic,
      isDefault: dto.isDefault,
    });

    return ListResponseDto.fromEntity(list);
  }

  @Get()
  @ApiOperation({ summary: 'Get all lists for current user' })
  @ApiResponse({
    status: 200,
    description: 'Lists retrieved successfully',
    type: [ListResponseDto],
  })
  async getUserLists(@CurrentUser() user: User): Promise<ListResponseDto[]> {
    const lists = await this.getUserListsUseCase.execute({ userId: user.id });
    return lists.map((list) => ListResponseDto.fromEntity(list));
  }

  @Get(':listId')
  @ApiOperation({ summary: 'Get a specific list with all items' })
  @ApiResponse({
    status: 200,
    description: 'List retrieved successfully',
    type: ListResponseDto,
  })
  @ApiResponse({ status: 404, description: 'List not found' })
  async getList(@Param('listId') listId: string): Promise<ListResponseDto> {
    const list = await this.listRepository.findByIdWithItems(listId);
    if (!list) {
      throw new Error('List not found');
    }

    return ListResponseDto.fromEntity(list, true);
  }

  @Post(':listId/books')
  @ApiOperation({ summary: 'Add a book to a list' })
  @ApiResponse({
    status: 201,
    description: 'Book added to list successfully',
    type: ListItemResponseDto,
  })
  @ApiResponse({ status: 404, description: 'List or book not found' })
  @ApiResponse({ status: 409, description: 'Book already in list' })
  async addBookToList(
    @Param('listId') listId: string,
    @Body() dto: AddBookToListDto,
  ): Promise<ListItemResponseDto> {
    const item = await this.addBookToListUseCase.execute({
      listId,
      bookId: dto.bookId,
      status: dto.status,
      notes: dto.notes,
    });

    return ListItemResponseDto.fromEntity(item);
  }

  @Put('items/:itemId')
  @ApiOperation({ summary: 'Update a list item (status, progress, notes)' })
  @ApiResponse({
    status: 200,
    description: 'List item updated successfully',
    type: ListItemResponseDto,
  })
  @ApiResponse({ status: 404, description: 'List item not found' })
  async updateListItem(
    @Param('itemId') itemId: string,
    @Body() dto: UpdateListItemDto,
  ): Promise<ListItemResponseDto> {
    const item = await this.updateListItemUseCase.execute({
      itemId,
      status: dto.status,
      currentPage: dto.currentPage,
      notes: dto.notes,
    });

    return ListItemResponseDto.fromEntity(item);
  }

  @Delete('items/:itemId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove a book from a list' })
  @ApiResponse({
    status: 204,
    description: 'Book removed from list successfully',
  })
  @ApiResponse({ status: 404, description: 'List item not found' })
  async removeBookFromList(@Param('itemId') itemId: string): Promise<void> {
    await this.removeBookFromListUseCase.execute({ itemId });
  }
}
