import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToMany,
  JoinTable,
  Index,
} from 'typeorm';
import { Author } from './author.entity';

@Entity('books')
export class Book {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, nullable: true })
  @Index()
  isbn10?: string;

  @Column({ unique: true, nullable: true })
  @Index()
  isbn13?: string;

  @Column()
  @Index()
  title: string;

  @Column({ nullable: true })
  subtitle?: string;

  @ManyToMany(() => Author, (author) => author.books, { eager: true, cascade: true })
  @JoinTable({
    name: 'book_authors',
    joinColumn: { name: 'book_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'author_id', referencedColumnName: 'id' },
  })
  authors: Author[];

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ nullable: true })
  publisher?: string;

  @Column({ nullable: true })
  publishedDate?: string;

  @Column({ type: 'int', nullable: true })
  pageCount?: number;

  @Column({ type: 'simple-array', nullable: true })
  categories?: string[];

  @Column({ nullable: true })
  language?: string;

  @Column({ nullable: true })
  thumbnailUrl?: string;

  @Column({ nullable: true })
  coverImageUrl?: string;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0 })
  averageRating: number;

  @Column({ type: 'int', default: 0 })
  ratingsCount: number;

  @Column({ type: 'varchar', default: 'pending' })
  @Index()
  status: 'pending' | 'approved' | 'rejected';

  @Column({ nullable: true })
  googleBooksId?: string;

  @Column({ nullable: true })
  openLibraryId?: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt?: Date;

  // Domain methods
  approve(): void {
    this.status = 'approved';
  }

  reject(): void {
    this.status = 'rejected';
  }

  isPending(): boolean {
    return this.status === 'pending';
  }

  isApproved(): boolean {
    return this.status === 'approved';
  }

  hasISBN(): boolean {
    return !!(this.isbn10 || this.isbn13);
  }

  getAuthorsNames(): string {
    return this.authors.map((author) => author.name).join(', ');
  }

  updateRating(newRating: number): void {
    const totalRating = this.averageRating * this.ratingsCount;
    this.ratingsCount += 1;
    this.averageRating = (totalRating + newRating) / this.ratingsCount;
  }
}
