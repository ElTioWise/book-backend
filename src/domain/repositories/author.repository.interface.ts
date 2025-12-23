import { Author } from '../entities/author.entity';

export interface IAuthorRepository {
  findById(id: string): Promise<Author | null>;
  findByName(name: string): Promise<Author | null>;
  findOrCreate(name: string): Promise<Author>;
  searchByName(name: string, limit?: number): Promise<Author[]>;
  findAll(page: number, limit: number): Promise<{ authors: Author[]; total: number }>;
  save(author: Author): Promise<Author>;
  update(id: string, data: Partial<Author>): Promise<Author>;
  delete(id: string): Promise<void>;
  existsByName(name: string): Promise<boolean>;
}

export const AUTHOR_REPOSITORY = Symbol('AUTHOR_REPOSITORY');
