import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Author } from '../../../domain/entities/author.entity';
import { IAuthorRepository } from '../../../domain/repositories/author.repository.interface';

@Injectable()
export class AuthorRepository implements IAuthorRepository {
  constructor(
    @InjectRepository(Author)
    private readonly repository: Repository<Author>,
  ) {}

  async findById(id: string): Promise<Author | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByName(name: string): Promise<Author | null> {
    return this.repository.findOne({ where: { name } });
  }

  async findOrCreate(name: string): Promise<Author> {
    let author = await this.findByName(name);
    if (!author) {
      author = this.repository.create({ name });
      author = await this.repository.save(author);
    }
    return author;
  }

  async searchByName(name: string, limit: number = 10): Promise<Author[]> {
    return this.repository.find({
      where: { name: ILike(`%${name}%`) },
      take: limit,
      order: { createdAt: 'DESC' },
    });
  }

  async findAll(page: number = 1, limit: number = 10): Promise<{ authors: Author[]; total: number }> {
    const [authors, total] = await this.repository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: { name: 'ASC' },
    });
    return { authors, total };
  }

  async save(author: Author): Promise<Author> {
    return this.repository.save(author);
  }

  async update(id: string, data: Partial<Author>): Promise<Author> {
    await this.repository.update(id, data);
    const author = await this.findById(id);
    if (!author) {
      throw new Error('Author not found after update');
    }
    return author;
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  async existsByName(name: string): Promise<boolean> {
    const count = await this.repository.count({ where: { name } });
    return count > 0;
  }
}
