import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../../domain/entities/user.entity';
import { UserRepository } from '../../infrastructure/database/repositories/user.repository';
import { USER_REPOSITORY } from '../../domain/repositories/user.repository.interface';
import { UserController } from '../controllers/user.controller';
import { UserService } from '../../application/services/user.service';
import { GetProfileUseCase } from '../../application/use-cases/user/get-profile.use-case';
import { GetUserByIdUseCase } from '../../application/use-cases/user/get-user-by-id.use-case';
import { UpdateProfileUseCase } from '../../application/use-cases/user/update-profile.use-case';
import { ChangePasswordUseCase } from '../../application/use-cases/user/change-password.use-case';
import { ListUsersUseCase } from '../../application/use-cases/user/list-users.use-case';
import { UpdateUserRoleUseCase } from '../../application/use-cases/user/update-user-role.use-case';
import { ActivateUserUseCase } from '../../application/use-cases/user/activate-user.use-case';
import { DeactivateUserUseCase } from '../../application/use-cases/user/deactivate-user.use-case';
import { DeleteUserUseCase } from '../../application/use-cases/user/delete-user.use-case';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UserController],
  providers: [
    // Repository
    {
      provide: USER_REPOSITORY,
      useClass: UserRepository,
    },
    // User Use Cases
    GetProfileUseCase,
    GetUserByIdUseCase,
    UpdateProfileUseCase,
    ChangePasswordUseCase,
    // Admin Use Cases
    ListUsersUseCase,
    UpdateUserRoleUseCase,
    ActivateUserUseCase,
    DeactivateUserUseCase,
    DeleteUserUseCase,
    // Service
    UserService,
  ],
  exports: [UserService],
})
export class UserModule {}
