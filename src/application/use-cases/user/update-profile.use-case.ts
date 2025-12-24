import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  type IUserRepository,
  USER_REPOSITORY,
} from '@src/domain/repositories/user.repository.interface';
import type { User } from '@src/domain/entities/user.entity';
import { MESSAGES_ES } from '@src/shared/constants';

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

    if (!user) throw new NotFoundException(MESSAGES_ES.USER.NOT_FOUND);

    // Check if nickname is taken by another user
    if (dto.nickname && dto.nickname !== user.nickname) {
      const existingUser = await this.userRepository.findByNickname(
        dto.nickname,
      );
      if (existingUser && existingUser.id !== userId)
        throw new ConflictException(MESSAGES_ES.USER.NICKNAME_TAKEN);
    }

    return await this.userRepository.update(userId, dto);
  }
}
