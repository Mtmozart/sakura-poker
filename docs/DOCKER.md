# Docker Configuration Guide

This guide explains the Docker setup for Sakura Planning.

## Overview

The project uses Docker Compose to orchestrate three services:
1. **PostgreSQL** — Database (internal to Docker network)
2. **NestJS Backend** — API server on port 8080
3. **Next.js Frontend** — Web server on port 3000

---

## Required Dockerfiles

### Backend Dockerfile (`backend/Dockerfile`)

The backend Dockerfile should follow this pattern:

```dockerfile
# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Production stage
FROM node:18-alpine

WORKDIR /app

# Install only production dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy built application from builder
COPY --from=builder /app/dist ./dist

# Expose port
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:8080/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Start application
CMD ["node", "dist/main"]
```

**Key points:**
- Uses Alpine Linux for smaller image size
- Multi-stage build to reduce final image size
- Includes health check endpoint
- Exposes port 8080
- Runs `npm run build` to compile TypeScript to JavaScript
- Only copies `dist/` and `node_modules` to production image

---

### Frontend Dockerfile (`frontend/Dockerfile`)

The frontend Dockerfile should follow this pattern:

```dockerfile
# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Production stage
FROM node:18-alpine

WORKDIR /app

# Install only production dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy built application from builder
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public

# Expose port
EXPOSE 3000

# Start application
CMD ["npm", "run", "start"]
```

**Key points:**
- Uses Alpine Linux for smaller image size
- Multi-stage build to reduce final image size
- Copies `.next` (Next.js compiled output) to production image
- Copies `public` folder for static assets
- Exposes port 3000
- Runs `npm run build` during build phase
- Starts with `npm run start` (production Next.js server)

---

## Running with Docker Compose

### Build and Start

```bash
# Build all images and start services
docker-compose up --build

# Build and start in background
docker-compose up -d --build

# Start without rebuilding images
docker-compose up
```

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres
```

### Stop Services

```bash
# Stop all services (keep volumes)
docker-compose stop

# Stop and remove containers (keep volumes)
docker-compose down

# Stop and remove containers and volumes
docker-compose down -v
```

### Access Services

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8080
- **Swagger Docs:** http://localhost:8080/api/docs
- **Database:** `localhost:5432` (from Docker network)

---

## Development with Docker

For active development, you may want to use volume mounts to reload code changes automatically:

```yaml
backend:
  volumes:
    - ./backend/src:/app/src  # Mount source for live reload
    - /app/node_modules       # Exclude node_modules from mount

frontend:
  volumes:
    - ./frontend/src:/app/src
    - ./frontend/public:/app/public
    - /app/node_modules
    - /app/.next
```

The current `docker-compose.yml` includes these mounts and runs `npm run dev` commands.

---

## Production Deployment

For production, create a `docker-compose.prod.yml`:

```yaml
version: '3.9'

services:
  postgres:
    image: postgres:16-alpine
    restart: always
    environment:
      POSTGRES_USER: sakura_user
      POSTGRES_PASSWORD: ${DATABASE_PASSWORD}
      POSTGRES_DB: sakura_planning
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - sakura-network

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    restart: always
    ports:
      - "8080:8080"
    depends_on:
      - postgres
    environment:
      PORT: 8080
      NODE_ENV: production
      DATABASE_HOST: postgres
      DATABASE_USER: sakura_user
      DATABASE_PASSWORD: ${DATABASE_PASSWORD}
      DATABASE_NAME: sakura_planning
      JWT_SECRET: ${JWT_SECRET}
      JWT_REFRESH_SECRET: ${JWT_REFRESH_SECRET}
      CORS_ORIGIN: ${CORS_ORIGIN}
      SECURE_COOKIE: "true"
    networks:
      - sakura-network

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    restart: always
    ports:
      - "3000:3000"
    depends_on:
      - backend
    environment:
      NEXT_PUBLIC_API_URL: ${API_URL}
      NEXT_PUBLIC_SOCKET_URL: ${SOCKET_URL}
    networks:
      - sakura-network

networks:
  sakura-network:
    driver: bridge

volumes:
  postgres_data:
```

**Key differences from development:**
- `restart: always` for automatic restart on failure
- No volume mounts for source code
- Environment variables loaded from `.env.prod`
- `NODE_ENV: production` and `SECURE_COOKIE: true` in backend
- No `npm run dev` commands; uses optimized `npm start`

---

## Troubleshooting

### Port Already in Use

```bash
# Find process using port
lsof -i :8080      # macOS/Linux
netstat -ano | findstr :8080  # Windows

# Kill process
kill -9 <PID>      # macOS/Linux
taskkill /F /PID <PID>  # Windows
```

### Database Connection Issues

```bash
# Check if PostgreSQL is running
docker-compose exec postgres pg_isready -U sakura_user

# View PostgreSQL logs
docker-compose logs postgres
```

### Frontend Can't Connect to Backend

Ensure:
1. Backend is running and healthy: `docker-compose exec backend npm run health`
2. `NEXT_PUBLIC_API_URL` points to correct backend address
3. CORS is configured: check backend logs for CORS errors
4. No firewall blocking port 8080

---

## Resource Limits (Optional)

To limit Docker container resources, add to `docker-compose.yml`:

```yaml
services:
  backend:
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
        reservations:
          cpus: '0.25'
          memory: 256M

  frontend:
    deploy:
      resources:
        limits:
          cpus: '0.25'
          memory: 256M
        reservations:
          cpus: '0.1'
          memory: 128M

  postgres:
    deploy:
      resources:
        limits:
          cpus: '1'
          memory: 1G
        reservations:
          cpus: '0.5'
          memory: 512M
```

---

## Health Checks

All services include health checks (except PostgreSQL in this example):

```bash
# Check service health
docker-compose ps

# Manually health check
docker-compose exec backend curl -f http://localhost:8080/health || exit 1
```

---

## Next Steps

1. Create both Dockerfiles with the provided templates
2. Run `docker-compose up --build`
3. Access services at the URLs listed above
4. Check logs for any errors: `docker-compose logs -f`
5. For production, use `docker-compose.prod.yml` with environment variables
