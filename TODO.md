# API Shield - Resume Boost Implementation Plan

## Overview
This document outlines 3 high-impact improvements to make your project resume-ready.

---

## TASK 1: Docker & Docker Compose Setup
**Estimated Time**: 45 minutes | **Difficulty**: Easy | **Resume Impact**: ⭐⭐⭐⭐⭐

### 1.1 Create Dockerfile
- Create `Dockerfile` in root directory
- Set base image to `node:20-alpine` (lightweight)
- Copy `package.json` and `package-lock.json`
- Install dependencies with `npm ci` (clean install)
- Copy entire source code
- Build TypeScript: `npm run build`
- Expose port 5500
- Start with `npm start` (run compiled JS)
- Use multi-stage build to reduce image size

### 1.2 Create docker-compose.yml
- Define `app` service (Node.js)
  - Build from Dockerfile
  - Expose port 5500
  - Environment variables from `.env`
  - Depends on `redis` service
  - Volume mount for logs
- Define `redis` service
  - Image: `redis:7-alpine`
  - Expose port 6379
  - Health check
- Define `postgres` service (optional but recommended)
  - Image: `postgres:16-alpine`
  - Environment: POSTGRES_DB, POSTGRES_USER, POSTGRES_PASSWORD
  - Expose port 5432
  - Volume mount for data persistence
- Add network bridge for service communication

### 1.3 Update .env for Docker
- Create `.env.docker` with Docker-specific values
  - `REDIS_URL=redis://redis:6379`
  - `DATABASE_URL=postgresql://user:pass@postgres:5432/api_shield`
  - `PORT=5500`
  - `NODE_ENV=production`

### 1.4 Create .dockerignore
- Add `node_modules`
- Add `dist`
- Add `.git`
- Add `logs`

### 1.5 Test Docker Setup
- Run `docker-compose up` from project root
- Verify app starts without errors
- Test API via `http://localhost:5500/health`
- Verify Redis connects
- Run `docker-compose down` to cleanup

### 1.6 Documentation
- Add Docker setup section to README.md
- Include commands: `docker-compose up`, `docker-compose down`
- Document volume mounts and ports

---

## TASK 2: Testing + GitHub Actions CI/CD
**Estimated Time**: 2 hours | **Difficulty**: Medium | **Resume Impact**: ⭐⭐⭐⭐⭐

### 2.1 Install Testing Dependencies
- Run: `npm install --save-dev jest @types/jest ts-jest @testing-library/node redis-mock`
- Run: `npm install --save-dev supertest @types/supertest`

### 2.2 Create Jest Configuration
- Create `jest.config.js` in root
  - Preset: `ts-jest`
  - Test environment: `node`
  - Collect coverage
  - Test match: `**/__tests__/**/*.test.ts`

### 2.3 Create Tests Directory Structure
- Create `__tests__/` folder in root
  - `__tests__/middlewares/` subfolder
  - `__tests__/routes/` subfolder
  - `__tests__/utils/` subfolder

### 2.4 Write Middleware Tests
- `__tests__/middlewares/rateLimiter.test.ts`
  - Test rate limiting enforcement
  - Test within limit (should pass)
  - Test exceeding limit (should fail)
  - Test violation counter increments
  - Test IP blocking after 50 violations
- `__tests__/middlewares/apiKeysValidator.test.ts`
  - Test valid API key (should pass)
  - Test missing API key (should fail)
  - Test invalid API key (should fail)
  - Test config extraction (plan, limit, time)
- `__tests__/middlewares/ipBlockCheck.test.ts`
  - Test non-blocked IP (should pass)
  - Test blocked IP (should fail)

### 2.5 Write Route Tests
- `__tests__/routes/apiKeyManage.test.ts`
  - Test POST `/api/api-key/create` (create new API key)
  - Test GET `/api/api-key/` (fetch all keys)
  - Test GET `/api/api-key/remove/:api_key` (delete key)
- `__tests__/routes/apiUsage.test.ts`
  - Test GET `/api/api-usage/` (usage data)
  - Test GET `/api/api-usage/summary` (summary stats)

### 2.6 Write Utility Tests
- `__tests__/utils/helpers.test.ts`
  - Test `ApiKeyGenerator()` produces 12-char alphanumeric string
  - Test multiple calls generate different keys

### 2.7 Update package.json Scripts
- Add test script: `"test": "jest"`
- Add test watch script: `"test:watch": "jest --watch"`
- Add coverage script: `"test:coverage": "jest --coverage"`

### 2.8 Create GitHub Actions Workflow
- Create `.github/workflows/` directory
- Create `.github/workflows/ci.yml`
  - Trigger on: `push` to main/develop, `pull_request`
  - Node.js 20 setup
  - Install dependencies
  - Run linting (add ESLint later)
  - Build TypeScript (`npm run build`)
  - Run tests (`npm test`)
  - Generate coverage report
  - (Optional) Upload coverage to Codecov

### 2.9 Verify Tests Pass Locally
- Run `npm test` from terminal
- Verify all tests pass
- Check coverage (target: 70%+)

### 2.10 Documentation
- Add Testing section to README.md
- Include commands: `npm test`, `npm run test:watch`
- Add CI/CD status badge to README

---

## TASK 3: PostgreSQL Persistence + Admin Authentication
**Estimated Time**: 3 hours | **Difficulty**: Hard | **Resume Impact**: ⭐⭐⭐⭐⭐

### 3.1 Install Database Dependencies
- Run: `npm install pg dotenv-cli`
- Run: `npm install jsonwebtoken bcryptjs`
- Run: `npm install --save-dev @types/jsonwebtoken @types/bcryptjs`

### 3.2 Create Database Schema
- Create `db/schema.sql` file
  - Table: `users` (id, username, email, password_hash, role, created_at)
  - Table: `api_keys` (id, user_id, key_hash, plan, limit, time_window, created_at, expires_at, is_active)
  - Table: `usage_logs` (id, api_key_id, route, ip, timestamp, status_code)
  - Table: `violation_logs` (id, ip, violation_count, last_violation_at, is_blocked)
  - Add indexes on frequently queried columns (api_key, user_id, ip)

### 3.3 Create Database Connection Module
- Create `config/database.ts`
  - Use `pg.Pool` to connect to PostgreSQL
  - Read `DATABASE_URL` from `.env`
  - Export query function
  - Add error handling and connection logging

### 3.4 Create Database Initialization Script
- Create `db/init.ts` script
  - On startup, check if tables exist
  - If not, create tables from schema
  - Seed default admin user if needed
  - Run this on server startup

### 3.5 Create Authentication Middleware
- Create `middlewares/authMiddleware.ts`
  - Extract JWT from `Authorization: Bearer <token>` header
  - Verify JWT signature using secret key
  - Extract user info from token payload
  - Attach user to `req.user`
  - Throw error if invalid/missing token

### 3.6 Create JWT Utility Functions
- Create `utils/jwt.ts`
  - Function: `generateToken(user_id, role, expiresIn = '7d')`
  - Function: `verifyToken(token)`
  - Use `jsonwebtoken` library

### 3.7 Create Admin Login Endpoint
- Create POST `/admin/login`
  - Request body: `{ username, password }`
  - Query: find user by username in PostgreSQL
  - Compare password with bcrypt
  - Generate JWT token
  - Return token in response
  - Example response: `{ success: true, token: "eyJh..." }`

### 3.8 Update API Key Management with Auth
- Update POST `/api/api-key/create` 
  - Add `authMiddleware` (require JWT)
  - Extract `user_id` from `req.user`
  - Store new API key in PostgreSQL
  - Include user_id, plan, limit, expiry
  - Still store in Redis for fast lookup
- Update GET `/api/api-key/`
  - Add `authMiddleware`
  - Only return keys belonging to authenticated user
  - Or return all keys if admin role
- Update GET `/api/api-key/remove/:api_key`
  - Add `authMiddleware`
  - Only allow deletion if key belongs to user
  - Mark as inactive in PostgreSQL (soft delete)

### 3.9 Create Route Handler for Protected Endpoints
- Create `routes/adminRoutes.ts`
  - POST `/admin/login` (create)
  - GET `/admin/keys` (list user's keys - protected)
  - POST `/admin/keys` (create new key - protected)
  - DELETE `/admin/keys/:api_key` (remove - protected)
  - GET `/admin/stats` (usage stats - protected)

### 3.10 Migrate Current Redis Data to PostgreSQL
- Create migration script `db/migrate.ts`
  - For each API key in Redis:
    - Extract plan, limit, time
    - Create record in `api_keys` table
    - Keep in Redis for backward compatibility
- Run migration script once

### 3.11 Update Configuration for Database
- Update `.env` with:
  - `DATABASE_URL=postgresql://user:password@localhost:5432/api_shield`
  - `JWT_SECRET=your-secret-key-here`
  - `JWT_EXPIRES_IN=7d`
- Update docker-compose.yml to include PostgreSQL service
- Create `.env.example` with placeholders

### 3.12 Update Error Handling
- Add database error cases to `errorHandler.ts`
  - Handle connection errors
  - Handle constraint violations
  - Return meaningful error messages

### 3.13 Test Database Integration
- Test creating admin user and logging in
- Test creating API key (authenticated)
- Test fetching keys with auth token
- Test deleting key
- Verify data persists in PostgreSQL

### 3.14 Add Database Tests
- Write tests for auth middleware
- Write tests for JWT utility functions
- Write tests for admin endpoints
- Mock database calls in tests

### 3.15 Documentation
- Add Database Schema section to README.md
- Document admin login process
- Provide example JWT token usage
- Add database setup instructions

---

## Additional Quick Wins (Optional but Recommended)

### A. Fix Typos & Bugs
- Fix "messgae" → "message" in server.ts
- Fix ".env" typo: "prodcution" → "production"
- Fix route syntax: `/remove:api_key` → `/remove/:api_key` in [apiKeyManage.ts](apiKeyManage.ts)
- Differentiate `/latest-episode` and `/older-episode` responses
- Make API key expiry configurable (not hardcoded 24 hours)

### B. Add ESLint + Prettier
- Install: `npm install --save-dev eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin prettier eslint-config-prettier`
- Create `.eslintrc.json`
- Create `.prettierrc`
- Add to package.json: `"lint": "eslint .", "format": "prettier --write ."`

### C. Create README.md
- Project description
- Features list
- Tech stack
- Setup instructions (Docker & local)
- API endpoints documentation
- Database schema diagram
- Architecture overview
- Contributing guidelines

### D. Add .env.example
- Copy `.env` content as template
- Replace sensitive values with placeholders

---

## Completion Checklist

### Task 1 (Docker)
- Dockerfile created and tested
- docker-compose.yml with Redis and PostgreSQL
- .dockerignore file created
- Local testing passed
- README updated with Docker instructions

### Task 2 (Testing + CI/CD)
- Jest configured
- Middleware tests written (70%+ coverage)
- Route tests written
- All tests passing locally
- GitHub Actions workflow created
- Workflow triggers on push/PR

### Task 3 (PostgreSQL + Auth)
- PostgreSQL schema created
- Database connection module built
- Auth middleware implemented
- JWT utilities created
- Admin login endpoint working
- API key endpoints protected with auth
- Tests for auth and DB passing
- README updated with auth docs

---

## Resume Bullet Points (After Completion)
```
✅ Containerized full-stack application with Docker & Docker Compose 
   (Redis, PostgreSQL, Node.js) ensuring production-ready deployment

✅ Implemented comprehensive test suite (Jest + Supertest) with 70%+ code coverage 
   and automated CI/CD pipeline with GitHub Actions for continuous integration

✅ Designed and implemented role-based access control with JWT authentication 
   and PostgreSQL persistence layer for secure API key management
```

---

## Notes
- Start with Task 1 (easiest, builds momentum)
- Tasks can be done in parallel after setup
- Test each task locally before moving to next
- Push to GitHub after each task completion
- Update README continuously as you progress
