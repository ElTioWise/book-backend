import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  Unique,
} from 'typeorm';
import { BookList } from './book-list.entity';
import { Book } from './book.entity';

export enum ReadingStatus {
  WANT_TO_READ = 'want_to_read',
  READING = 'reading',
  READ = 'read',
  DID_NOT_FINISH = 'did_not_finish',
}

@Entity('list_items')
@Unique(['listId', 'bookId']) // A book can only be added once to a list
export class ListItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  @Index()
  listId: string;

  @ManyToOne(() => BookList, (list) => list.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'listId' })
  list: BookList;

  @Column('uuid')
  @Index()
  bookId: string;

  @ManyToOne(() => Book, { eager: true })
  @JoinColumn({ name: 'bookId' })
  book: Book;

  @Column({
    type: 'varchar',
    enum: ReadingStatus,
    default: ReadingStatus.WANT_TO_READ,
  })
  status: ReadingStatus;

  @Column({ type: 'int', nullable: true })
  currentPage?: number;

  @Column({ type: 'int', default: 0 })
  position: number;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @Column({ type: 'date', nullable: true })
  startedAt?: Date;

  @Column({ type: 'date', nullable: true })
  finishedAt?: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Domain methods
  markAsReading(): void {
    this.status = ReadingStatus.READING;
    if (!this.startedAt) {
      this.startedAt = new Date();
    }
  }

  markAsRead(): void {
    this.status = ReadingStatus.READ;
    this.finishedAt = new Date();
    if (this.book?.pageCount) {
      this.currentPage = this.book.pageCount;
    }
  }

  markAsWantToRead(): void {
    this.status = ReadingStatus.WANT_TO_READ;
    this.startedAt = undefined;
    this.finishedAt = undefined;
    this.currentPage = undefined;
  }

  markAsDidNotFinish(): void {
    this.status = ReadingStatus.DID_NOT_FINISH;
    this.finishedAt = new Date();
  }

  updateProgress(currentPage: number): void {
    this.currentPage = currentPage;
    if (this.status === ReadingStatus.WANT_TO_READ) {
      this.markAsReading();
    }
  }

  getProgress(): number {
    if (!this.book?.pageCount || !this.currentPage) {
      return 0;
    }
    return Math.min(100, Math.round((this.currentPage / this.book.pageCount) * 100));
  }
}
