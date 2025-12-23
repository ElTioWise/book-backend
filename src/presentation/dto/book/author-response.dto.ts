import { ApiProperty } from '@nestjs/swagger';
import { Author } from '../../../domain/entities/author.entity';

export class AuthorResponseDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ example: 'Robert C. Martin' })
  name: string;

  @ApiProperty({ example: 'Robert Cecil Martin (Uncle Bob)...', required: false })
  biography?: string;

  @ApiProperty({ example: '1952-12-05', required: false })
  birthDate?: string;

  @ApiProperty({ example: null, required: false })
  deathDate?: string;

  @ApiProperty({ example: 'https://example.com/photo.jpg', required: false })
  photoUrl?: string;

  @ApiProperty({ example: 'American', required: false })
  nationality?: string;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  updatedAt: Date;

  static fromEntity(author: Author): AuthorResponseDto {
    const dto = new AuthorResponseDto();
    dto.id = author.id;
    dto.name = author.name;
    dto.biography = author.biography;
    dto.birthDate = author.birthDate;
    dto.deathDate = author.deathDate;
    dto.photoUrl = author.photoUrl;
    dto.nationality = author.nationality;
    dto.createdAt = author.createdAt;
    dto.updatedAt = author.updatedAt;
    return dto;
  }
}
