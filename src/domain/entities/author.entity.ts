import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  Index,
} from 'typeorm';
import { Book } from './book.entity';

@Entity('authors')
export class Author {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @Index()
  name: string;

  @Column({ type: 'text', nullable: true })
  biography?: string;

  @Column({ nullable: true })
  birthDate?: string;

  @Column({ nullable: true })
  deathDate?: string;

  @Column({ nullable: true })
  photoUrl?: string;

  @Column({ nullable: true })
  nationality?: string;

  @ManyToMany(() => Book, (book) => book.authors)
  books: Book[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Domain methods
  isAlive(): boolean {
    return !this.deathDate;
  }

  getFullLifespan(): string {
    if (this.birthDate && this.deathDate) {
      return `${this.birthDate} - ${this.deathDate}`;
    } else if (this.birthDate) {
      return `${this.birthDate} - Present`;
    }
    return 'Unknown';
  }
}
