# Discord Webhook Scheduler

Full-stack application for scheduling and monitoring Discord webhook tasks with cron expressions.

**Tech Stack:** Next.js 16, Hono.js, Bun, PostgreSQL, Redis, Drizzle ORM, TanStack Query

## Prerequisites

- Docker & Docker Compose
- Bun (local dev)
- Node.js 20+ (local dev)

## Quick Start with Docker

```bash
# Clone and navigate
git clone <repository-url>
cd isg

# Configure environment
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
# Edit both .env files and set matching API_KEY values

# Start all services
docker-compose up -d

# Access
# Frontend: http://localhost:3000
# Backend: http://localhost:3001
# Health: http://localhost:3001/health
```

Migrations run automatically on startup.

## Local Development

### Backend
```bash
cd apps/api
bun install
cp .env.example .env  # Edit with your config

# Start PostgreSQL & Redis (Docker)
docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=discord_scheduler postgres:16-alpine
docker run -d -p 6379:6379 redis:7-alpine

# Run migrations and start
bun run db:migrate
bun run dev  # Runs on :3001
```

### Frontend
```bash
cd apps/web
npm install
cp .env.example .env.local  # Edit with API_URL and API_KEY

npm run dev  # Runs on :3000
```

## Running Tests

```bash
cd apps/api
bun test
```

## API Endpoints

**Authentication:** All endpoints require `X-API-Key` or `Authorization: Bearer <key>` header.

### Tasks
```
GET    /api/tasks              # List tasks (query: page, limit, status)
GET    /api/tasks/:id          # Get task by ID
POST   /api/tasks              # Create task
PUT    /api/tasks/:id          # Update task
DELETE /api/tasks/:id          # Delete task
POST   /api/tasks/:id/execute  # Execute task manually
```

### Logs
```
GET    /api/logs               # List logs (query: page, limit, taskId, status)
GET    /api/logs/task/:id      # Get logs for task
```

### Dashboard
```
GET    /api/dashboard/stats    # Get statistics
GET    /api/dashboard/history  # Get execution history (query: days)
```

### Example Request (Postman/Thunder Client)
```bash
POST http://localhost:3001/api/tasks
Headers:
  Content-Type: application/json
  X-API-Key: your-api-key

Body:
{
  "name": "Daily Reminder",
  "description": "Send daily reminder at 9 AM",
  "schedule": "0 9 * * *",
  "webhookUrl": "https://discord.com/api/webhooks/...",
  "payloadJson": {
    "content": "Good morning!",
    "embeds": [{ "title": "Reminder", "color": 3066993 }]
  },
  "maxRetry": 3
}
```

## Development with Claude Code CLI

This project was engineered using Claude Code (Cline) as the primary AI coding assistant. Below are professional engineering prompts and expected workflows.

### Installation

```bash
# Install Cline VSCode Extension
# Or use Claude Code CLI (if available in your region)
```

### Engineering Workflow with Claude Code

#### 1. Architecture & Planning

**Prompt Template:**
```
Task: Design a [FEATURE] for [SYSTEM]

Requirements:
- [REQUIREMENT_1]
- [REQUIREMENT_2]
- [REQUIREMENT_3]

Constraints:
- Must follow existing architecture patterns
- Must maintain type safety (TypeScript)
- Must include error handling
- Must be testable

Expected Output:
1. Technical specification
2. File structure changes
3. Implementation plan with steps
4. Risk assessment
```

**Example:**
```
Task: Design a task scheduling system for Discord webhooks

Requirements:
- Schedule tasks using cron expressions
- Execute Discord webhooks at specified times
- Retry failed executions with exponential backoff
- Log all execution attempts

Constraints:
- Must use node-cron for scheduling
- Must use Drizzle ORM for persistence
- Must use Redis for distributed locking
- Must handle timezone considerations

Expected Output:
1. Technical specification
2. File structure changes
3. Implementation plan with steps
4. Risk assessment
```

**Claude Code Output:**
```
PLAN:
1. Database Schema Design
   - Create tasks table (id, name, schedule, webhook_url, status, etc.)
   - Create task_logs table (id, task_id, execution_time, status, message)
   
2. Service Layer Implementation
   - SchedulerService: Manage cron jobs lifecycle
   - DiscordWebhookService: Handle webhook execution with retry logic
   
3. API Layer
   - Task CRUD endpoints with validation
   - Manual execution endpoint
   - Log retrieval endpoints

4. Testing Strategy
   - Unit tests for each service
   - Integration tests for API endpoints
   - Mock Discord webhook responses

TODO:
- [ ] Define Drizzle schema for tasks and logs tables
- [ ] Implement SchedulerService with node-cron integration
- [ ] Implement DiscordWebhookService with axios and retry logic
- [ ] Create Zod validation schemas
- [ ] Implement API routes with Hono.js
- [ ] Add comprehensive error handling
- [ ] Write unit tests (coverage >80%)
- [ ] Add integration tests
- [ ] Document API endpoints
```

#### 2. Feature Implementation

**Prompt Template:**
```
Implement [FEATURE] following this specification:

Context:
- Current codebase uses [TECH_STACK]
- Existing patterns: [PATTERNS]
- Related files: [FILES]

Requirements:
1. [DETAILED_REQUIREMENT_1]
2. [DETAILED_REQUIREMENT_2]

Acceptance Criteria:
- [ ] Functionality works as specified
- [ ] Type safety maintained (no 'any' types)
- [ ] Error handling included
- [ ] Unit tests written
- [ ] Code follows existing style

Security Considerations:
- Input validation
- SQL injection prevention
- API authentication
```

**Example:**
```
Implement retry logic for Discord webhook failures

Context:
- Using axios for HTTP requests
- Current DiscordWebhookService in apps/api/src/services/discord.service.ts
- Drizzle ORM for database operations

Requirements:
1. Retry up to 3 times on failure
2. Use exponential backoff (2^attempt seconds)
3. Log each retry attempt
4. Update task status after max retries exceeded

Acceptance Criteria:
- [ ] Retries work with exponential backoff
- [ ] All attempts logged to database
- [ ] Task status updated correctly
- [ ] Tests cover success, partial failure, and total failure cases
- [ ] TypeScript types are explicit

Security Considerations:
- Validate webhook URLs before sending
- Sanitize logged error messages
- Rate limit retry attempts
```

**Claude Code Output:**
```
PLAN:
1. Update DiscordWebhookService.execute() method
2. Add retry logic with exponential backoff calculation
3. Create database log entries for each attempt
4. Update task status based on final result
5. Add comprehensive error handling

TODO:
- [ ] Add retry configuration to environment variables
- [ ] Implement exponential backoff function
- [ ] Wrap axios call in retry loop
- [ ] Log each attempt to task_logs table
- [ ] Update task.last_executed_at timestamp
- [ ] Set task.status to 'failed' after max retries
- [ ] Add unit tests for retry scenarios
- [ ] Handle network timeouts appropriately
```

#### 3. Code Refactoring

**Prompt Template:**
```
Refactor [COMPONENT/MODULE] to improve [ASPECT]

Current Issues:
- [ISSUE_1]
- [ISSUE_2]

Goals:
- [GOAL_1]
- [GOAL_2]

Constraints:
- Maintain backward compatibility
- No breaking API changes
- Preserve existing tests
```

**Example:**
```
Refactor frontend components to separate concerns

Current Issues:
- Components have mixed data fetching and UI logic
- Large component files (>200 lines)
- Duplicate code across components
- Direct API calls in components

Goals:
- Extract data fetching to custom hooks
- Create reusable utility functions
- Reduce component size (<100 lines)
- Single responsibility principle

Constraints:
- Maintain existing functionality
- Don't break TypeScript types
- Preserve React Query caching behavior
```

**Claude Code Output:**
```
PLAN:
1. Create custom hooks directory (hooks/)
2. Extract API calls to hooks/useTasks.ts, hooks/useLogs.ts
3. Create utility functions in lib/utils/
4. Split large components into smaller sub-components
5. Update imports across affected files

TODO:
- [ ] Create hooks/useTasks.ts with CRUD operations
- [ ] Create hooks/useLogs.ts for log fetching
- [ ] Create lib/utils/date-formatter.ts
- [ ] Create lib/utils/error-handler.ts
- [ ] Split Dashboard into Dashboard, StatsCard, RecentLogs
- [ ] Split TaskList into TaskList, TaskListItem
- [ ] Update all component imports
- [ ] Verify no TypeScript errors
- [ ] Test all refactored components
```

#### 4. Bug Fixing

**Prompt Template:**
```
Debug and fix: [BUG_DESCRIPTION]

Environment:
- [ENV_DETAILS]

Steps to Reproduce:
1. [STEP_1]
2. [STEP_2]

Expected Behavior:
[EXPECTED]

Actual Behavior:
[ACTUAL]

Error Messages:
[ERROR_LOGS]

Files Involved:
- [FILE_1]
- [FILE_2]
```

### Best Practices for Claude Code Prompts

1. **Be Specific and Structured**
   - Include context, requirements, and constraints
   - Define expected outputs clearly
   - Reference specific files and line numbers when possible

2. **Request PLAN + TODO Format**
   - Always ask for a step-by-step plan
   - Request a TODO checklist for tracking
   - Use checkboxes for progress tracking

3. **Include Safety Requirements**
   - Specify type safety requirements
   - Mention error handling expectations
   - Include security considerations
   - Request input validation

4. **Provide Technical Context**
   - Mention tech stack and versions
   - Reference existing patterns
   - Include related file paths
   - Share relevant code snippets

5. **Define Success Criteria**
   - List acceptance criteria
   - Specify test coverage expectations
   - Define performance requirements
   - Include documentation needs

### Example Development Session

```bash
# Session 1: Initial Planning
You: "Design complete backend architecture for Discord webhook scheduler with 
      PostgreSQL, Redis, and cron scheduling. Include database schema, service 
      layer, API routes, and authentication. Output: Technical spec + file structure."

Claude: [Provides detailed PLAN with 15+ steps and comprehensive TODO list]

# Session 2: Implementation
You: "Implement database schema from the plan using Drizzle ORM. Files: 
      apps/api/src/db/schema.ts. Requirements: Tasks table, TaskLogs table, 
      proper indexes, TypeScript types exported."

Claude: [Generates schema code with PLAN and TODO for next steps]

# Session 3: Testing
You: "Write comprehensive unit tests for DiscordWebhookService. Cover: success 
      case, retry logic, max retries exceeded, network errors. Use Bun test 
      framework. File: apps/api/src/tests/discord.service.test.ts"

Claude: [Generates test file with multiple test cases and TODO for edge cases]

# Session 4: Review
You: "Review complete backend codebase for: type safety issues, missing error 
      handling, security vulnerabilities, missing tests. Provide prioritized 
      fix list."

Claude: [Provides detailed audit with PLAN for fixes]
```

## License

MIT
