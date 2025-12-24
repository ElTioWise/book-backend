import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  type IUserRepository,
  USER_REPOSITORY,
} from '@src/domain/repositories/user.repository.interface';
import type { User } from '@src/domain/entities/user.entity';
import { MESSAGES_ES, ROLES, UserRole } from '@src/shared/constants';

@Injectable()
export class UpdateUserRoleUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(userId: string, role: UserRole): Promise<User> {
    const user = await this.userRepository.findById(userId);

    if (!user) throw new NotFoundException(MESSAGES_ES.USER.NOT_FOUND);

    // Validate role
    const validRoles = [ROLES.USER, ROLES.MODERATOR, ROLES.ADMIN];
    if (!validRoles.includes(role)) {
      throw new BadRequestException(MESSAGES_ES.ROLES.ROLE_INVALID);
    }

    return await this.userRepository.update(userId, { role });
  }
}
