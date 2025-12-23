# BookHub Backend - Setup Complete

## What Has Been Implemented

### ✅ Core Infrastructure
- **Clean Architecture Structure**: Complete folder structure following hexagonal architecture
- **Docker Compose**: PostgreSQL 15, Redis 7, ElasticSearch 8.11
- **Environment Configuration**: `.env` and `.env.example` files with all required variables
- **TypeORM**: Fully configured with PostgreSQL connection
- **Swagger/OpenAPI**: Auto-generated API documentation at `/api/docs`
- **Security**: Helmet, CORS, rate limiting, global exception filter
- **Validation**: Global validation pipe with class-validator

### ✅ Authentication System
- **User Entity**: Complete domain entity with TypeORM decorators
- **Repository Pattern**: Interface in domain layer, implementation in infrastructure
- **JWT Authentication**: Access tokens (15min) and refresh tokens (7 days)
- **Password Hashing**: bcrypt with 10 salt rounds
- **Guards**: JWT auth guard and roles guard
- **Decorators**: `@Public()`, `@Roles()`, `@CurrentUser()`
- **Use Cases**: RegisterUseCase, LoginUseCase
- **Auth Endpoints**:
  - `POST /api/v1/auth/register` - Register new user
  - `POST /api/v1/auth/login` - Login user
  - `POST /api/v1/auth/refresh` - Refresh access token
  - `POST /api/v1/auth/logout` - Logout user (placeholder)

### ✅ Exception Handling
- **Custom Exceptions**: Domain-specific exceptions
  - `EntityNotFoundException`
  - `EntityAlreadyExistsException`
  - `InvalidCredentialsException`
  - `UnauthorizedException`
  - `ForbiddenException`
  - `ValidationException`
  - `BusinessRuleViolationException`
- **Global Exception Filter**: Centralized error handling with proper HTTP status codes

### ✅ Book Catalog Domain
- **Entities**:
  - `Book`: Complete domain entity with ISBN, title, authors, categories, ratings, etc.
  - `Author`: Author entity with biographical information
- **Value Objects**: ISBN validator supporting ISBN-10 and ISBN-13 formats
- **Repository Pattern**:
  - `IBookRepository` interface in domain layer
  - `IAuthorRepository` interface in domain layer
  - Implementations in infrastructure layer with TypeORM
- **External API Integration**:
  - Google Books API service for searching books
  - OpenLibrary API service for searching books
  - Automatic fallback between APIs
- **Use Cases**:
  - `SearchBookByISBNUseCase`: Search by ISBN with local DB + external APIs
  - `SearchBookByNameUseCase`: Search by title/author with deduplication
- **Book Endpoints**:
  - `GET /api/v1/books/search/isbn?isbn={isbn}&saveIfNotExists={bool}` - Search by ISBN
  - `GET /api/v1/books/search?query={query}&searchType={title|author|all}&limit={num}&searchExternal={bool}` - Search by name

### ✅ Lists & Collections Domain
- **Entities**:
  - `BookList`: Reading list entity with public/private and default flags
  - `ListItem`: Items in lists with reading status, progress tracking, notes
- **Reading Statuses**: `want_to_read`, `reading`, `read`, `did_not_finish`
- **Repository Pattern**:
  - `IBookListRepository` interface in domain layer
  - `IListItemRepository` interface in domain layer
  - Implementations in infrastructure layer with TypeORM
- **Use Cases**:
  - `CreateListUseCase`: Create new reading lists
  - `AddBookToListUseCase`: Add books to lists with status
  - `UpdateListItemUseCase`: Update reading status, progress, notes
  - `RemoveBookFromListUseCase`: Remove books from lists
  - `GetUserListsUseCase`: Get all lists for a user
- **List Endpoints**:
  - `POST /api/v1/lists` - Create new list
  - `GET /api/v1/lists` - Get user's lists
  - `GET /api/v1/lists/:listId` - Get list with items
  - `POST /api/v1/lists/:listId/books` - Add book to list
  - `PUT /api/v1/lists/items/:itemId` - Update list item (status/progress/notes)
  - `DELETE /api/v1/lists/items/:itemId` - Remove book from list

## How to Start Development

### 1. Start Docker Services
```bash
docker-compose up -d
```

Wait for services to be healthy:
- PostgreSQL: http://localhost:5432
- Redis: http://localhost:6379
- ElasticSearch: http://localhost:9200

### 2. Run Database Migrations
```bash
# TypeORM will auto-create tables if DATABASE_SYNC=true in .env
# For production, create migrations:
pnpm run migration:generate -- -n InitialSchema
pnpm run migration:run
```

### 3. Start the Application
```bash
# Development mode with hot-reload
pnpm run start:dev

# Production mode
pnpm run build
pnpm run start:prod
```

### 4. Access the Application
- **API**: http://localhost:3000/api/v1
- **Swagger Docs**: http://localhost:3000/api/docs
- **Health Check**: http://localhost:3000/api/v1/ (default NestJS route)

## Testing the Authentication

### 1. Register a new user
```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!",
    "nickname": "testuser"
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!"
  }'
```

### 3. Use the access token
```bash
curl http://localhost:3000/api/v1/protected-route \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Project Structure

```
src/
├── domain/                     # Business logic layer
│   ├── entities/              # User.entity.ts
│   ├── value-objects/         # Email.vo.ts
│   ├── repositories/          # IUserRepository interface
│   └── events/                # (empty for now)
│
├── application/               # Use cases and services
│   ├── use-cases/
│   │   └── auth/             # RegisterUseCase, LoginUseCase
│   └── services/             # AuthService (JWT generation)
│
├── infrastructure/            # External dependencies
│   ├── database/
│   │   ├── repositories/     # UserRepository implementation
│   │   ├── migrations/       # (to be generated)
│   │   └── typeorm.config.ts
│   └── auth/
│       └── strategies/       # JwtStrategy (Passport)
│
├── presentation/              # HTTP layer
│   ├── controllers/          # AuthController
│   ├── dto/                  # RegisterDto, LoginDto, etc.
│   ├── guards/               # JwtAuthGuard, RolesGuard
│   ├── decorators/           # @Public, @Roles, @CurrentUser
│   ├── filters/              # HttpExceptionFilter
│   └── modules/              # AuthModule
│
└── shared/                    # Shared utilities
    ├── constants/            # CONSTANTS, ROLES
    ├── exceptions/           # Custom exception classes
    ├── utils/                # (empty for now)
    └── types/                # (empty for now)
```

## Testing the Book Catalog

### 1. Search book by ISBN
```bash
# Search for Clean Code by ISBN-13
curl "http://localhost:3000/api/v1/books/search/isbn?isbn=9780132350884&saveIfNotExists=true"

# Search by ISBN-10
curl "http://localhost:3000/api/v1/books/search/isbn?isbn=0132350882"
```

### 2. Search books by title
```bash
# Search by title
curl "http://localhost:3000/api/v1/books/search?query=Clean%20Code&searchType=title&limit=10"

# Search by author
curl "http://localhost:3000/api/v1/books/search?query=Robert%20Martin&searchType=author&limit=5"

# Search all (title + author)
curl "http://localhost:3000/api/v1/books/search?query=programming&searchType=all&limit=20"
```

## Next Steps (Phase 2)

### ElasticSearch Integration
- [ ] Set up ElasticSearch index for books
- [ ] Implement full-text search with ElasticSearch
- [ ] Add autocomplete/suggestions for book search

### Lists & Collections Domain
- [ ] Create BookList entity
- [ ] Create ListItem entity
- [ ] Create ReadingStatus enum
- [ ] Implement CRUD for lists
- [ ] Implement add/remove books to lists

### Testing
- [ ] Unit tests for use cases
- [ ] Integration tests for repositories
- [ ] E2E tests for authentication flow

### Additional Features
- [ ] Redis cache for session management
- [ ] File upload for avatars
- [ ] User profile endpoints
- [ ] Admin endpoints for user management

## Important Notes

1. **Security**:
   - Change `JWT_SECRET` and `REFRESH_TOKEN_SECRET` in production
   - Never commit `.env` file to git (already in .gitignore)
   - Use strong passwords in production database

2. **Database**:
   - Set `DATABASE_SYNC=false` in production
   - Use migrations instead of auto-sync
   - Backup database regularly

3. **Rate Limiting**:
   - Current: 10 requests/minute per IP
   - Adjust in `.env` based on needs
   - Consider Redis-backed rate limiting for distributed systems

4. **Clean Architecture**:
   - Domain layer must not depend on infrastructure
   - Use dependency injection for all services
   - Keep business logic in use cases, not controllers

## Troubleshooting

### Docker services won't start
```bash
docker-compose down -v
docker-compose up -d
```

### Database connection errors
- Check if PostgreSQL is running: `docker ps`
- Check connection details in `.env`
- Check database logs: `docker logs bookhub-postgres`

### TypeScript compilation errors
```bash
pnpm run build
# Fix any errors shown
```

### Application won't start
- Check all dependencies installed: `pnpm install`
- Check `.env` file exists
- Check port 3000 is not in use

---

**Status**: ✅ Core infrastructure, authentication, book catalog, and reading lists complete
**Next**: Implement Reviews & Ratings domain
**Last Updated**: 2025-12-23
