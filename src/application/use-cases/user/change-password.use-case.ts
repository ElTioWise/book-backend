import {
  Injectable,
  Inject,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  USER_REPOSITORY,
  type IUserRepository,
} from '@src/domain/repositories/user.repository.interface';
import { MESSAGES_ES } from '@src/shared/constants';
import { comparePasswords, hashPassword } from '@src/shared/utils/encrypt';

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}

@Injectable()
export class ChangePasswordUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(userId: string, dto: ChangePasswordDto): Promise<void> {
    const user = await this.userRepository.findByEmailWithPassword(
      (await this.userRepository.findById(userId))?.email || '',
    );

    if (!user) throw new NotFoundException(MESSAGES_ES.USER.NOT_FOUND);

    // OAuth users cannot change password
    if (user.oauthProvider)
      throw new UnauthorizedException(MESSAGES_ES.USER.OAUTH_ERROR);

    // Verify current password
    const isPasswordValid = await comparePasswords(
      dto.currentPassword,
      user.password || '',
    );
    if (!isPasswordValid)
      throw new UnauthorizedException(MESSAGES_ES.USER.PASSWORD_ERROR);

    // Hash new password
    const hashedPassword = await hashPassword(dto.newPassword);

    // Update password
    await this.userRepository.update(userId, { password: hashedPassword });
  }
}
