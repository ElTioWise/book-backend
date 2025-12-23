# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

BookHub is a mobile-first book management application with social features built with NestJS. The project follows Clean Architecture (Hexagonal Architecture) principles to ensure separation of concerns and maintainability.

**Current Status**: Fresh NestJS project - core architecture needs to be implemented.

## Development Commands

```bash
# Install dependencies
pnpm install

# Development server with hot-reload
pnpm run start:dev

# Production build
pnpm run build
pnpm run start:prod

# Linting and formatting
pnpm run lint
pnpm run format

# Testing
pnpm run test              # Run unit tests
pnpm run test:watch        # Run tests in watch mode
pnpm run test:cov          # Run tests with coverage
pnpm run test:e2e          # Run end-to-end tests
pnpm run test:debug        # Debug tests

# Single test file
pnpm run test -- user.service.spec.ts
```

## Architecture Structure

The codebase follows Clean Architecture with these layers (to be implemented):

```
src/
├── domain/                 # Enterprise Business Rules
│   ├── entities/          # Domain entities (User, Book, etc.)
│   ├── value-objects/     # Immutable value objects (ISBN, Email)
│   ├── repositories/      # Repository interfaces (ports)
│   └── events/            # Domain events
│
├── application/           # Application Business Rules
│   ├── use-cases/        # Use case implementations
│   ├── services/         # Application services
│   └── interfaces/       # Application interfaces
│
├── infrastructure/        # Frameworks & Drivers
│   ├── database/
│   │   ├── repositories/ # Repository implementations
│   │   ├── migrations/   # Database migrations
│   │   └── seeds/        # Seed data
│   ├── external-services/
│   │   ├── google-books/ # Google Books API integration
│   │   └── open-library/ # OpenLibrary API integration
│   ├── storage/          # File storage (images)
│   ├── search/           # ElasticSearch integration
│   └── cache/            # Redis cache
│
├── presentation/          # Interface Adapters
│   ├── controllers/      # REST controllers
│   ├── dto/              # Data Transfer Objects
│   ├── guards/           # Auth guards
│   ├── decorators/       # Custom decorators
│   └── filters/          # Exception filters
│
└── shared/               # Shared utilities
    ├── constants/
    ├── exceptions/
    ├── utils/
    └── types/
```

## Key Design Patterns

### Repository Pattern
Domain layer defines interfaces, infrastructure implements them:
```typescript
// domain/repositories/book.repository.interface.ts
export interface IBookRepository {
  findById(id: string): Promise<Book | null>;
  save(book: Book): Promise<Book>;
}

// infrastructure/database/repositories/book.repository.ts
@Injectable()
export class BookRepository implements IBookRepository {
  // TypeORM/Prisma implementation
}
```

### Dependency Injection
- Use NestJS DI container
- Inject repository interfaces, not implementations
- Use `@Injectable()` for all services and repositories

### Use Cases
- Each use case is a single class with one public method
- Use cases orchestrate domain entities and call repositories
```typescript
@Injectable()
export class CreateUserUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(dto: CreateUserDto): Promise<User> {
    // Business logic here
  }
}
```

## Naming Conventions

- **Entities**: PascalCase - `User`, `Book`, `BookList`
- **Use Cases**: PascalCase with suffix - `CreateUserUseCase`, `FindBookByISBNUseCase`
- **Services**: PascalCase with suffix - `UserService`, `BookService`
- **Repositories**: PascalCase with suffix - `UserRepository`, `BookRepository`
- **DTOs**: PascalCase with suffix - `CreateUserDto`, `LoginDto`
- **Interfaces**: PascalCase with `I` prefix - `IUserRepository`, `IBookRepository`
- **Constants**: SCREAMING_SNAKE_CASE - `MAX_FILE_SIZE`, `JWT_EXPIRY`
- **Variables/Functions**: camelCase

## File Naming

- **Entities**: `user.entity.ts`, `book.entity.ts`
- **Use Cases**: `create-user.use-case.ts`
- **Services**: `user.service.ts`
- **Repositories**: `user.repository.ts`, `user.repository.interface.ts`
- **Controllers**: `user.controller.ts`
- **DTOs**: `create-user.dto.ts`, `user-response.dto.ts`
- **Tests**: `user.service.spec.ts`, `user.controller.spec.ts`

## Technology Stack

### Core Backend
- **Framework**: NestJS 11+
- **Language**: TypeScript 5+
- **Package Manager**: pnpm
- **Runtime**: Node.js (configured for ES2023, nodenext modules)

### Planned Infrastructure (not yet implemented)
- **Database**: PostgreSQL 15+ with TypeORM or Prisma
- **Cache**: Redis 7+
- **Search**: ElasticSearch 8+
- **Auth**: Passport.js + JWT
- **Validation**: class-validator, class-transformer
- **Documentation**: Swagger/OpenAPI
- **Testing**: Jest + Supertest

### External APIs (future)
- Google Books API: `https://www.googleapis.com/books/v1/volumes`
- OpenLibrary API: `https://openlibrary.org/api/books`
- OAuth providers: Google, Facebook, Apple

## Domain Entities

### Core Domains
1. **User Management**: Authentication, profiles, RBAC (USER, MODERATOR, ADMIN)
2. **Book Catalog**: Books, authors, ISBN validation, external API integration
3. **Lists & Collections**: Personal reading lists, reading status tracking
4. **Reviews & Ratings**: User reviews (1-5 stars), moderation
5. **Social Features**: Follow users, recommendations, activity feed
6. **Content Moderation**: Book requests, admin approval workflow

## Security Requirements

### Authentication & Authorization
- JWT tokens with refresh tokens (15min access, 7 days refresh)
- Refresh tokens stored in Redis
- RBAC with guards: `@Roles('admin', 'moderator')`
- Password hashing with bcrypt (10 salt rounds)

### Rate Limiting
Configure with `@nestjs/throttler`:
- General endpoints: 10 req/min
- Search: 30 req/min
- Registration: 5 req/hour
- Image upload: 5 req/min

### Validation
- Use `class-validator` for all DTOs
- Validate ISBN format (ISBN-10 and ISBN-13)
- Sanitize HTML in user-generated content
- Validate file uploads (format, size, dimensions)

### Production Security
- Helmet.js for security headers
- CORS properly configured
- HTTPS only
- No stack traces exposed
- No secrets in code (use environment variables)

## Git Workflow

### Branch Strategy
```
main          # Production-ready code
develop       # Development branch
feature/*     # New features
fix/*         # Bug fixes
hotfix/*      # Urgent production fixes
```

### Commit Convention (Conventional Commits)
```
feat: add ISBN search endpoint
fix: correct email validation logic
docs: update API documentation
refactor: extract rating logic to use case
test: add unit tests for BookService
chore: update dependencies
```

## Code Review Checklist

When implementing or reviewing code:
- [ ] Follows Clean Architecture layer separation
- [ ] Repository interfaces in domain, implementations in infrastructure
- [ ] Use cases handle business logic, not controllers
- [ ] DTOs properly validated with class-validator
- [ ] Error handling with proper exceptions
- [ ] Unit tests written for services and use cases
- [ ] No business logic in controllers
- [ ] No direct database access from controllers
- [ ] Dependency injection properly used
- [ ] Type safety maintained (no `any` types unless necessary)

## Testing Guidelines

### Unit Tests
- Test use cases in isolation with mocked repositories
- Test services with mocked dependencies
- Test domain entity logic
- Aim for >80% coverage

### Integration Tests
- Test repository implementations with real database (test database)
- Test external API integrations with mock servers

### E2E Tests
- Test complete user flows
- Use Supertest for HTTP testing
- Run against test database
- Located in `test/` directory

## Development Workflow

When adding new features:

1. **Start with Domain Layer**
   - Create entity in `domain/entities/`
   - Create repository interface in `domain/repositories/`
   - Define value objects if needed

2. **Application Layer**
   - Create use cases in `application/use-cases/`
   - Implement business logic
   - Add application services if needed

3. **Infrastructure Layer**
   - Implement repository in `infrastructure/database/repositories/`
   - Add external service integrations if needed
   - Configure database entities/migrations

4. **Presentation Layer**
   - Create DTOs in `presentation/dto/`
   - Create controller in `presentation/controllers/`
   - Add guards, decorators, filters as needed
   - Wire up in module

5. **Testing**
   - Write unit tests for use cases
   - Write integration tests for repositories
   - Write E2E tests for endpoints

## Important Notes

- **Module Resolution**: Project uses `nodenext` module resolution - use explicit file extensions in imports where required
- **Strict TypeScript**: `strictNullChecks` enabled - handle null/undefined explicitly
- **Clean Architecture**: Always respect layer boundaries - domain should not depend on infrastructure
- **Dependency Direction**: Dependencies point inward (infrastructure → application → domain)
- **No Frameworks in Domain**: Domain layer should be framework-agnostic (no NestJS decorators in domain entities)

## Database Migrations

When database is configured:
```bash
# Generate migration (TypeORM example)
pnpm run migration:generate -- -n CreateUsersTable

# Run migrations
pnpm run migration:run

# Revert last migration
pnpm run migration:revert
```

## Environment Variables

Expected environment variables (create `.env` file):
```
# Server
PORT=3000
NODE_ENV=development

# Database (when configured)
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=bookhub
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d

# Redis (when configured)
REDIS_HOST=localhost
REDIS_PORT=6379

# External APIs
GOOGLE_BOOKS_API_KEY=your-key
```

## Module Organization

Each feature should be organized as a NestJS module:
```typescript
@Module({
  imports: [],
  controllers: [UserController],
  providers: [
    // Use cases
    CreateUserUseCase,
    FindUserByEmailUseCase,
    // Services
    UserService,
    // Repositories (bind interface to implementation)
    { provide: 'IUserRepository', useClass: UserRepository },
  ],
  exports: [UserService],
})
export class UserModule {}
```
