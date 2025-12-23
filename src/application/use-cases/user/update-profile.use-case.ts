import { Injectable, Inject, NotFoundException, ConflictException } from '@nestjs/common';
import { USER_REPOSITORY, type IUserRepository } from '../../../domain/repositories/user.repository.interface';
import type { User } from '../../../domain/entities/user.entity';

export interface UpdateProfileDto {
  nickname?: string;
  avatarUrl?: string;
}

@Injectable()
export class UpdateProfileUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(userId: string, dto: UpdateProfileDto): Promise<User> {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if nickname is taken by another user
    if (dto.nickname && dto.nickname !== user.nickname) {
      const existingUser = await this.userRepository.findByNickname(dto.nickname);
      if (existingUser && existingUser.id !== userId) {
        throw new ConflictException('Nickname is already taken');
      }
    }

    const updatedUser = await this.userRepository.update(userId, dto);
    return updatedUser;
  }
}
