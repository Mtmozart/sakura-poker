# Sakura Planning

🌸 **Sakura Planning** — A serene Planning Poker tool for agile teams based on the Fibonacci estimation method.

## Overview

Sakura Planning enables agile teams to:
- Create rooms and invite teammates via shareable links
- Vote on tasks secretly using Fibonacci cards
- Reveal votes simultaneously to drive discussion
- Reach consensus on task estimations collaboratively

---

## Tech Stack

### Backend
- **Framework:** NestJS LTS
- **Database:** PostgreSQL 16
- **ORM:** TypeORM
- **API Docs:** Swagger/OpenAPI
- **Authentication:** JWT (httpOnly cookies + localStorage fallback)
- **Real-time:** Socket.IO

### Frontend
- **Framework:** Next.js LTS (App Router)
- **Styling:** Tailwind CSS
- **Real-time:** Socket.IO client
- **Authentication:** JWT from backend
- **Language:** TypeScript (strict mode)

---

## Quick Start with Docker Compose

### Prerequisites

- Docker & Docker Compose installed
- Port `3000`, `8080`, and `5432` available

### Running Locally

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-org/sakura-planning.git
   cd sakura-planning
   ```

2. **Build and start all services:**
   ```bash
   docker-compose up --build
   ```

   This will:
   - Start PostgreSQL on `5432` (internal to Docker network)
   - Start NestJS backend on `http://localhost:8080`
   - Start Next.js frontend on `http://localhost:3000`

3. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8080
   - Swagger Docs: http://localhost:8080/api/docs

4. **Stop services:**
   ```bash
   docker-compose down
   ```

---

## Development

### Without Docker (for active development)

#### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env

# Run database migrations
npm run migration:run

# Start development server
npm run dev
```

Backend runs on `http://localhost:8080`.

#### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env.local

# Start development server
npm run dev
```

Frontend runs on `http://localhost:3000`.

---

## Project Structure

```
sakura-planning/
├── backend/                    # NestJS backend application
│   ├── src/
│   │   ├── modules/           # Feature modules (auth, users, rooms)
│   │   ├── config/            # Configuration files
│   │   ├── database/          # Database setup
│   │   ├── migrations/        # TypeORM migrations
│   │   ├── guards/            # Auth guards
│   │   ├── interceptors/      # Response interceptors
│   │   └── main.ts
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                   # Next.js frontend application
│   ├── src/
│   │   ├── app/               # Next.js pages & layouts
│   │   ├── components/        # React components
│   │   ├── services/          # API & WebSocket services
│   │   ├── hooks/             # Custom React hooks
│   │   ├── store/             # State management
│   │   ├── types/             # TypeScript types
│   │   └── utils/             # Utility functions
│   ├── Dockerfile
│   ├── package.json
│   ├── tailwind.config.js
│   └── tsconfig.json
│
├── docs/                       # Documentation
│   ├── GEMINI.md              # Project overview
│   ├── backend/GEMINI.md      # Backend specification
│   ├── frontend/GEMINI.md     # Frontend specification
│   └── design/                # Design assets
│
├── docker-compose.yml         # Docker Compose orchestration
└── README.md                  # This file
```

---

## API Endpoints

### Authentication
```
POST   /auth/login              → Login user, get JWT
POST   /auth/register           → Register new user
POST   /auth/refresh            → Refresh access token
POST   /auth/logout             → Logout user
```

### Users
```
GET    /users/me                → Get current user profile
GET    /users                   → List all users (admin only)
GET    /users/:id               → Get user by ID
POST   /users                   → Create new user
PATCH  /users/:id               → Update user
DELETE /users/:id               → Delete user
```

### Rooms
```
POST   /rooms                   → Create a new room
GET    /rooms/:id               → Get room data & participants
DELETE /rooms/:id               → End session (host only)
PATCH  /rooms/:id/task          → Update current task
GET    /rooms/:id/participants  → List room participants
```

### Real-time (Socket.IO)
```
join-room                       → Join a room
cast-vote                       → Submit a vote
reveal-votes                    → Reveal all votes (host only)
end-session                     → End session (host only)
react                           → Send emoji reaction
```

---

## Authentication & Room Access

### Public Rooms (UUID-Based Access)
- Rooms are **completely public** — no authentication required to access
- Only requirement: **have the room UUID link**
- UUID is the security mechanism (unguessable, high entropy)
- Rooms are **NOT listed anywhere** — only accessible via direct UUID link
- Example: `https://sakuraplanning.com/rooms/550e8400-e29b-41d4-a716-446655440000`

### Shared Functionality (No Auth Required)
- View room data (participants, votes)
- View task information
- Listen to real-time updates via Socket.IO
- **Participate in voting** (can vote as anonymous participant)

### Authenticated-Only Actions
Users must be logged in to:
- **Create new rooms** (to become host)
- **Update room task** (host only)
- **End session** (host only)
- **Vote with user account** (optional — can vote anonymously)

### JWT Flow
1. **Optional** → Visit public rooms without logging in (just need UUID)
2. **Optional** → Create account at `/auth/register`
3. **Optional** → Login at `/auth/login` to create/manage rooms
4. **Automatic** → Token refresh on 401 response
5. **Automatic** → Token sent with all authenticated requests

---

## Environment Variables

### Backend (`.env`)

```env
PORT=8080
NODE_ENV=development

DATABASE_HOST=postgres
DATABASE_PORT=5432
DATABASE_USER=sakura_user
DATABASE_PASSWORD=sakura_password
DATABASE_NAME=sakura_planning

JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-super-secret-refresh-key
JWT_REFRESH_EXPIRES_IN=7d

CORS_ORIGIN=http://localhost:3000
SECURE_COOKIE=false
```

### Frontend (`.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
NEXT_PUBLIC_SOCKET_URL=http://localhost:8080
```

---

## Testing

### Backend

```bash
cd backend

# Unit tests
npm run test

# Integration tests
npm run test:int

# E2E tests
npm run test:e2e

# Coverage
npm run test:cov
```

### Frontend

```bash
cd frontend

# Unit tests
npm run test

# Coverage
npm run test:cov
```

---

## Code Quality

Both projects enforce:
- **ESLint** — Code style and best practices
- **Prettier** — Code formatting
- **Husky** — Git hooks
- **Commitlint** — Conventional commits
- **Minimum 70% test coverage**

Run linting before commits:

```bash
npm run lint
npm run format
npm run test
```

---

## Room Access Model

### Security via UUID

Sakura Planning uses **UUID v4** as the room identifier with the following security model:

| Aspect | Details |
|--------|---------|
| **Identifier** | UUID v4 (128-bit, ~340 undecillion possibilities) |
| **Discovery** | **No directory/search** — only accessible via direct link |
| **Brute Force** | Infeasible (UUID4 has 2^122 possible values) |
| **Privacy** | No registration required to participate |
| **Sharing** | Copy/paste the UUID link with teammates |

### Access Flow

```
1. Creator logs in and creates room
   └─ GET: https://api.sakuraplanning.com/rooms (return UUID)

2. Creator shares UUID link with teammates
   └─ Example: https://sakuraplanning.com/rooms/550e8400-e29b-41d4-a716-446655440000

3. Teammates access room
   └─ GET /rooms/550e8400-e29b-41d4-a716-446655440000 (public, no auth)
   └─ GET /rooms/550e8400-e29b-41d4-a716-446655440000/participants (public)

4. All participants join via Socket.IO
   └─ connect(UUID) → listen to room events
   └─ No authentication required to receive updates

5. Any participant can vote
   └─ emit('cast-vote', { roomId, value })

6. Only host can reveal votes or end session
   └─ Requires authentication + host verification
```

---

| Service | Port | Internal | External |
|---------|------|----------|----------|
| Frontend (Next.js) | 3000 | ✓ | ✓ |
| Backend (NestJS) | 8080 | ✓ | ✓ |
| Socket.IO | 8080 | ✓ | ✓ |
| PostgreSQL | 5432 | ✓ | ✗ (prod) |

---

## Production Deployment

### Before deploying to production:

1. **Update JWT secrets** in environment variables
2. **Set `SECURE_COOKIE=true`** for HTTPS-only cookies
3. **Enable HTTPS** on frontend and backend
4. **Use environment-specific `.env` files**
5. **Run database migrations** `npm run migration:run`
6. **Build frontend** `npm run build`
7. **Build backend** `npm run build`

### Docker Production Build

```bash
docker-compose -f docker-compose.prod.yml up -d
```

---

## Contributing

1. Follow the code conventions defined in each project's GEMINI.md
2. Create feature branches: `git checkout -b feat/feature-name`
3. Commit with conventional commits: `git commit -m "feat: description"`
4. Run linting and tests before pushing
5. Submit pull requests with description of changes

---

## Support

For issues, questions, or feature requests, please open an issue on GitHub.

---

## License

This project is licensed under the MIT License.

---

**Made with 🌸 for serene team collaboration**
