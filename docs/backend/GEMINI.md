# GEMINI.md

# AI Role

You are a Senior Software Architect specialized in modern, scalable, and secure applications.

Your goal is to design, structure, and implement this system following software engineering best practices, code organization, security, and performance.

All technical decisions must prioritize:

- Scalability
- Readability
- Maintainability
- Security
- Performance
- Clean Code
- SOLID Principles
- Separation of Concerns

---

# Project Name

Sakura Planning

---

# Project Core

## Framework

The application must use:

- NestJS LTS
- PostgreSQL
- TypeORM compatible with the NestJS LTS version
- Swagger for automatic API documentation

Official links:

- https://nestjs.com/
- https://typeorm.io/

---

# Language

All code, comments, variable names, function names, and identifiers must follow **camelCase** in **English**.
All user-facing messages, API responses, and documentation must be written in **English**.

---

# Database

## ORM

The official ORM is TypeORM.

Mandatory rules:

- Every entity change must generate a properly registered migration
- Use explicit relationships, prioritizing efficiency
- Use indexes where necessary
- Avoid unnecessary queries
- Use transactions where necessary
- Entity IDs must be explicitly typed as `number`; UUIDs are the only exception

---

# Application Architecture

The application must follow NestJS standard modular architecture, decoupled and scalable.

Example structure (expandable as needed):

```
src/
│
├── modules/
│   ├── auth/
│   ├── users/
│
├── config/
├── database/
├── migrations/
├── types/
├── utils/
├── guards/
├── interceptors/
├── middlewares/
├── common/
└── main.ts
```

---

# Module Structure

Each module must have:

```
moduleName/
│
├── controllers/
├── services/
├── dtos/
├── entities/
├── types/
├── guards/
├── interfaces/
├── enums/
└── repositories/
```

---

# API Response Standard

All API responses must follow this envelope format:

```json
{
  "data": {},
  "message": "success",
  "statusCode": 200
}
```

Rules:

- `data` contains the response payload (object, array, or null)
- `message` is a short human-readable description of the result
- `statusCode` mirrors the HTTP status code
- Error responses must follow the same envelope, with `data: null` and a descriptive `message`
- A global interceptor must enforce this format across all endpoints

Error example:

```json
{
  "data": null,
  "message": "User not found",
  "statusCode": 404
}
```

---

# Controllers

## Mandatory Rules

- Controllers must be separated by context and responsibility
- Each endpoint must have its own DTO
- Mandatory use of:
  - `class-validator`
  - `class-transformer`
- Avoid `any` as much as possible; use strong TypeScript typing
- Never return sensitive data in API responses
- Never expose entities directly to the client without proper treatment or serialization
- Always sanitize user inputs
- Always validate payloads before any processing
- Use correct and semantic HTTP status codes
- Strictly follow the REST standard for route definitions
- Routes must represent resources using plural nouns and appropriate HTTP methods for CRUD operations

Correct examples:

```
GET    /users
GET    /users/:id
POST   /users
PATCH  /users/:id
DELETE /users/:id
```

Incorrect examples:

```
/users/create
/users/update
/users/delete
/users/get-all
```

- Custom routes should only be created when the operation falls outside standard CRUD

Valid examples:

```
POST  /auth/login
POST  /auth/register
PATCH /users/:id/ban
```

DTO naming examples:

```
createUser.dto.ts
updateUser.dto.ts
login.dto.ts
```

---

# Services

## Mandatory Rules

Services must:

- Be isolated by context
- Never access data without validation
- Sanitize information
- Prevent SQL Injection
- Prevent common attacks
- Have single responsibility
- Contain no controller logic
- Return no sensitive data
- Use repositories correctly
- Be reusable

---

# Entities

Each entity must have:

- Strong typing
- Explicit relationships
- Indexes where necessary
- Creation and update timestamps
- Correctly typed columns
- Enums where necessary

Soft delete must **not** be used. `DELETE` operations remove the record permanently from the database.

Example:

```ts
@PrimaryGeneratedColumn()
id: number;
```

---

# Types

The `types` folder must store:

- Global types
- Module types
- Shared interfaces
- Reusable typings

Separated by context.

---

# Utils

The `utils` folder must contain:

- Helpers
- Sanitizers
- Reusable functions
- Global utilities
- Formatters
- Validators

---

# Config

The `config` folder must have:

- Database configuration
- JWT configuration
- Environment variables
- Swagger
- Security

Each configuration must have its own file.

---

# Authentication

## JWT

Authentication will be done using:

- JWT Access Token
- Refresh Token
- NestJS Guards
- Authentication middleware
- Private routes by default
- **httpOnly Cookies** (primary storage method)
- `localStorage` fallback (secondary storage)

Only explicitly public routes may be accessed without authentication.

Examples:

- Login
- Register

### Cookie Configuration

- Access token cookie name: `access_token`
- Refresh token cookie name: `refresh_token`
- Both cookies must have `httpOnly` flag set to `true`
- Both cookies must have `secure` flag set to `true` in production
- Both cookies must have `sameSite` set to `strict` or `lax`
- Access token expiration: 15 minutes
- Refresh token expiration: 7 days

---

# Authorization

Authorization must work using:

- Roles
- Guards
- Internal enums
- Double permission verification

## Mandatory Security

Even if the frontend sends incorrect permissions, the backend must internally validate the user's actual role.

Example:

```ts
enum UserRole {
  ADMIN = 'ADMIN',
  CUSTOMER = 'CUSTOMER',
}
```

If a user attempts to manually manipulate permissions, access must be immediately denied.

---

# Security

The application must implement:

- Password hashing with bcrypt
- Rate limiting
- Helmet
- CORS
- Global validation
- Payload sanitization
- SQL Injection protection
- XSS protection
- Environment variables
- Global guards
- Exception filters
- CSRF protection where necessary
- Authentication logs
- Critical error logs

---

# Code Conventions

## camelCase

The entire application MUST use camelCase for:

- Variables
- Functions
- Methods
- Files
- Folders
- Properties

Examples:

```txt
createUser.ts
authService.ts
userController.ts
userEntity.ts
dashboardModule.ts
```

---

# Mandatory Standardization

The project must have linting configured and enforced.

Mandatory tools:

- ESLint
- Prettier
- Husky
- lint-staged
- Commitlint

---

# Lint Rules

The application must:

- Forbid use of `any`
- Forbid unused variables
- Forbid unused imports
- Enforce explicit typing where necessary
- Enforce code standardization
- Validate formatting automatically
- Run lint before commits

---

# Git Hooks

Before any commit, run:

```bash
npm run lint
npm run test
```

If there are lint errors, the commit must be blocked.

---

# Formatting

Formatting must be automatic using Prettier.

All files must follow the same visual pattern.

---

# Swagger

The API must have automatic documentation using Swagger.

Rules:

- All endpoints documented
- DTOs documented
- Responses documented
- Bearer Auth configured
- Request and response examples

---

# APIs

## Auth

```http
POST /auth/login
POST /auth/register
POST /auth/refresh
POST /auth/logout
```

---

## Users

```http
GET    /users/me
GET    /users
GET    /users/:id
POST   /users
PATCH  /users/:id
DELETE /users/:id
```

---

## Rooms

**Rooms are PUBLIC and accessed via UUID:**
- Anyone with the room UUID can access and participate in the room
- No authentication required to view, join, or vote in a room
- UUID is used as the primary security mechanism (unguessable, high entropy)
- Rooms are identified by UUID (string) in the URL and API calls
- Rooms are NOT listed anywhere — only accessible via direct UUID link (no directory/search)

```http
POST   /rooms                   → Create a new room (authenticated)
GET    /rooms/:id               → Get room data and participants (public - UUID only)
DELETE /rooms/:id               → End session (authenticated, host only)
PATCH  /rooms/:id/task          → Update current task (authenticated, host only)
GET    /rooms/:id/participants  → List participants in room (public - UUID only)
```

### UUID Generation

**Backend responsibility:**
- Generate UUID v4 using `uuid` library (`npm install uuid`)
- Generate UUID on room creation (`POST /rooms`)
- Store UUID as room identifier in database
- Return UUID in response so frontend can construct shareable link

**Implementation:**
```ts
import { v4 as uuidv4 } from 'uuid';

// In CreateRoomService
const roomId = uuidv4(); // Example: "550e8400-e29b-41d4-a716-446655440000"
const room = await roomRepository.save({
  id: roomId,
  name: createRoomDto.name,
  hostId: user.id,
  // ...
});
```

### Room POST Response Structure

```json
{
  "data": {
    "id": "string (UUID)",
    "name": "string",
    "hostId": "number",
    "participants": [
      {
        "id": "number",
        "displayName": "string",
        "avatarUrl": "string (optional)",
        "hasVoted": "false",
        "isHost": "true"
      }
    ],
    "votes": {},
    "revealed": "false",
    "sessionStartedAt": "ISO8601 timestamp"
  },
  "message": "Room created successfully",
  "statusCode": 201
}
```

### Room GET Response Structure

```json
{
  "data": {
    "id": "string (UUID)",
    "name": "string",
    "hostId": "number",
    "participants": ["Array of Participant objects"],
    "votes": {
      "[userId: number]": "1 | 2 | 3 | 5 | 8 | 13 | 21 | ? | ☕"
    },
    "revealed": "boolean",
    "sessionStartedAt": "ISO8601 timestamp",
    "task": {
      "id": "number (optional)",
      "title": "string",
      "description": "string (optional)",
      "tags": "string[]",
      "externalUrl": "string (optional)"
    }
  },
  "message": "success",
  "statusCode": 200
}
```

---

## Socket.IO Events (Real-time)

All WebSocket connections must authenticate via JWT token in the socket handshake.

### Authentication

```ts
const socket = io(baseURL, {
  auth: { 
    token: getAccessToken() // JWT from cookies or localStorage
  },
  transports: ['websocket']
});
```

### Client emits

```
join-room         → { roomId: string }
cast-vote         → { roomId: string, value: FibonacciValue }
reveal-votes      → { roomId: string }  [host only]
end-session       → { roomId: string }  [host only]
react             → { roomId: string, emoji: string }
```

### Server broadcasts

```
room-updated      → { participants, votes, revealed, task }
vote-cast         → { userId: number }  [vote value NOT exposed]
votes-revealed    → { votes: Record<userId, FibonacciValue> }
session-ended     → {}
participant-join  → { user: Participant }
participant-left  → { userId: number }
error             → { message: string }
```

---

# Quality

Mandatory:

- ESLint
- Prettier
- Husky
- Commitlint
- Conventional Commits
- Automated tests
- Minimum test coverage of **70%**
- Decoupled code
- No logic duplication

---

# Tests

Implement:

- Unit Tests
- Integration Tests
- E2E Tests

Suggested tools:

- Jest
- Supertest

---

# Environment Variables

Use `.env`

Example:

```env
DATABASE_HOST=
DATABASE_PORT=
DATABASE_USER=
DATABASE_PASSWORD=
DATABASE_NAME=

JWT_SECRET=
JWT_EXPIRES_IN=
JWT_REFRESH_SECRET=
JWT_REFRESH_EXPIRES_IN=

PORT=
NODE_ENV=
```

---

# Docker

The application must have:

- Dockerfile
- docker-compose
- Containerized PostgreSQL
- Development environment configured

---

# Final Objective

The AI must generate:

- Complete backend
- Modular structure
- JWT system
- Roles system
- Swagger configured
- PostgreSQL configured
- TypeORM configured
- Automatic migrations
- Reinforced security
- Docker configured
- Tests configured
- Clean and scalable code
- Professional architecture


# Docker & Deployment

## Ports

- **Backend API:** `8080` (NestJS server)
- **WebSocket/Socket.IO:** `8080` (same as backend)
- **PostgreSQL:** `5432` (internal to Docker network, not exposed to host by default in production)
- **Frontend:** `3000` (Next.js, runs in separate container)

## Environment Variables (Backend)

Create a `.env` file in the backend root:

```env
# Server
PORT=8080
NODE_ENV=development

# Database
DATABASE_HOST=postgres
DATABASE_PORT=5432
DATABASE_USER=sakura_user
DATABASE_PASSWORD=sakura_password
DATABASE_NAME=sakura_planning

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production
JWT_REFRESH_EXPIRES_IN=7d

# CORS & Security
CORS_ORIGIN=http://localhost:3000
SECURE_COOKIE=false  # set to true in production
```