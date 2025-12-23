import { Injectable, Inject, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { USER_REPOSITORY, type IUserRepository } from '../../../domain/repositories/user.repository.interface';
import * as bcrypt from 'bcrypt';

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

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // OAuth users cannot change password
    if (user.oauthProvider) {
      throw new UnauthorizedException('OAuth users cannot change password');
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(dto.currentPassword, user.password || '');
    if (!isPasswordValid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(dto.newPassword, 10);

    // Update password
    await this.userRepository.update(userId, { password: hashedPassword });
  }
}
