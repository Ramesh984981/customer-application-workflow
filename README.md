# Customer Application & Workflow Management System

[![Technical Assessment](https://img.shields.io/badge/Assessment-Round%201%20Full%20Stack-indigo.svg)](https://y-axis.com)
[![Next.js](https://img.shields.io/badge/Next.js-14.2.5-black.svg)](https://nextjs.org)
[![Node.js](https://img.shields.io/badge/Node.js-v20%2B-green.svg)](https://nodejs.org)
[![Prisma](https://img.shields.io/badge/Prisma-5.22.0-blue.svg)](https://prisma.io)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue.svg)](https://typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8.svg)](https://tailwindcss.com)
[![Tests](https://img.shields.io/badge/Tests-100%25%20Passing-emerald.svg)]()

A production-grade **Customer Application & Workflow Management System** built with **Next.js (App Router)** and **Node.js runtime**. It enables enterprise teams to manage customers, process multi-stage customer applications, assign work items, enforce strict state machine transitions, track immutable audit history, handle concurrent edits with optimistic locking, and reliably synchronize completed applications with external partner systems via idempotent, failure-resilient mechanics.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Features](#2-features)
3. [Tech Stack](#3-tech-stack)
4. [Setup Instructions](#4-setup-instructions)
5. [Demo Credentials](#5-demo-credentials)
6. [System Architecture](#6-architecture)
7. [Data Model & ER Diagram](#7-data-model)
8. [Workflow State Machine](#8-workflow)
9. [Authentication & RBAC](#9-authentication--authorization)
10. [External Integration & Resilience](#10-external-integration)
11. [Edge Cases Handled](#11-edge-cases)
12. [Assumptions & Technical Trade-offs](#12-assumptions--trade-offs)
13. [Incomplete Features](#13-incomplete-features)
14. [Production Considerations](#14-production-considerations)
15. [Automated Test Suite](#15-automated-testing)
16. [AI and Tools Used](#16-ai-and-tools-used)

---

## 1. Project Overview

Organizations handling visa immigration, loan approvals, compliance onboarding, and KYC verification need an auditable, multi-tier workflow engine. This system provides:
- **Centralized Customer Management**: Maintain rich applicant profiles with complete application history.
- **Workflow & Stage Governance**: Enforce strict, server-side validated state transitions preventing invalid or out-of-order state shifts.
- **Hierarchical Access Control (RBAC)**: Role-tailored experiences for Administrators (global), Team Managers (team-scoped), and Executives (self-assigned).
- **Sub-task Work Management**: Decompose complex applications into actionable work items with priority tracking and status updates.
- **Immutable Audit Trail**: Automatic logging of all application modifications, actor identities, and field deltas.
- **Resilient External System Synchronization**: Non-blocking asynchronous sync upon application completion with idempotency keys and manual/automatic retry workflows.
- **Optimistic Concurrency Control**: Prevention of lost updates when multiple users edit the same application simultaneously.

---

## 2. Features

- **Authentication & Role Switching**:
  - Secure JWT session authentication stored in HTTP-only cookies.
  - 1-click Demo profile cards on the login page for rapid role evaluation.
- **Customer Directory**:
  - Search by Name, Email, Phone, Company.
  - View full customer 360 profile with all linked historical applications.
  - Register new customers directly or inline during application creation.
- **Application Processing**:
  - Filterable by Status, Priority, Assignee, Team, Customer, and Date.
  - Search by Application ID (e.g. `APP-2026-0001`), Title, Customer info.
  - Pagination, loading states, empty states, and error alerts.
- **Workflow Stepper**:
  - Visual stage progression with active state highlights.
  - Server-side rejection of invalid status changes (HTTP 422).
- **Work Items (Sub-tasks)**:
  - Task checklists with progress bars, due dates, assignees, and completion toggles.
- **Activity & History Timeline**:
  - Complete, immutable audit log displaying actor, action, timestamp, and field diffs.
- **External Partner Synchronization**:
  - Decoupled mock sync triggered upon `COMPLETED` status.
  - Idempotency key deduplication.
  - Clear error diagnostics and 1-click retry interface.
- **Optimistic Concurrency Control**:
  - `version` tracking preventing stale overwrites with HTTP 409 Conflict.

---

## 3. Tech Stack

- **Frontend & Fullstack Runtime**: Next.js 14.2.5 (App Router, Server Components & Client Components)
- **Backend Runtime**: Node.js v20+
- **Database & ORM**: SQLite via Prisma ORM 5.22 (100% turnkey local run with zero Docker prerequisites; seamlessly portable to PostgreSQL/MySQL)
- **Authentication**: Stateless signed JWT in HTTP-Only Cookies + `bcryptjs` password hashing
- **Styling & UI**: Tailwind CSS 3.4 + Lucide React Icons
- **Validation & Business Logic**: Layered Domain Services + Zod / Custom Guards
- **Testing**: Native TypeScript automated test runner (`tsx`) with 100% pass rate

---

## 4. Setup Instructions

The project is structured for zero-friction setup without needing external database daemons.

### Step 1: Clone the repository
```bash
git clone <repository-url>
cd customer-workflow-system
```

### Step 2: Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Default `.env` settings:
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="super-secret-assessment-jwt-key-2026-secure-32chars"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
MOCK_EXTERNAL_API_URL="http://localhost:3000/api/mock-external"
MOCK_EXTERNAL_FAILURE_RATE=0.0
NODE_ENV="development"
```

### Step 3: Install Dependencies
```bash
npm install
```

### Step 4: Setup Database & Run Migrations
```bash
npm run db:push
```

### Step 5: Seed Demo Data
```bash
npm run db:seed
```

### Step 6: Run Automated Tests
```bash
npm test
```

### Step 7: Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 5. Demo Credentials

The database is pre-seeded with realistic records and accounts for all roles. All demo accounts use the password: **`Password123!`**

| Role | Email | Password | Scope & Responsibilities |
|---|---|---|---|
| **Administrator** | `admin@example.com` | `Password123!` | Global access. Can view/manage all teams, customers, applications, assignments, and retry sync. |
| **Manager (Alpha)** | `manager1@example.com` | `Password123!` | Operations Alpha Team. Oversees Alpha team applications, assigns/reassigns cases within Alpha, manages work items. |
| **Manager (Beta)** | `manager2@example.com` | `Password123!` | Underwriting Beta Team. Oversees Beta team applications and underwriting risk cases. |
| **Executive (Alpha)** | `executive1@example.com` | `Password123!` | Operations Alpha Team. Processes assigned applications, advances workflow, completes work items. |
| **Executive (Alpha)** | `executive2@example.com` | `Password123!` | Operations Alpha Team. Handles designated customer applications. |
| **Executive (Beta)** | `laxman@gmail.com` | `Password123!` | Underwriting Beta Team. Processes assigned risk cases. |

> **Tip:** You can also click any of the **1-Click Demo Profiles** directly on the `/login` page to sign in instantly.

---

## 6. Architecture

The application adopts a **Clean Layered Domain Architecture**:

```
src/
+-- app/                      # Next.js App Router (UI Pages & REST Endpoints)
¦   +-- (auth)/login/         # Auth pages
¦   +-- (dashboard)/          # Authenticated App views (Dashboard, Apps, Customers, Users)
¦   +-- api/                  # REST API Route Handlers
+-- components/               # Modular UI Presentation Layer
¦   +-- applications/         # WorkflowStepper, WorkItemsList, ActivityTimeline, SyncStatusCard, Modals
¦   +-- layout/               # Sidebar, Header, Shell
¦   +-- ui/                   # Button, Card, Badge, Modal, EmptyState, LoadingSpinner
+-- lib/                      # Shared Types, Utilities, Status badge mappers
+-- server/                   # Backend Domain Services & Business Logic Layer
    +-- db.ts                 # Prisma Client Singleton
    +-- auth/                 # JWT Signing & Session extraction
    +-- middleware/           # RBAC Access Control & Team Scoping Guards
    +-- services/             # Pure Domain Services:
    ¦   +-- workflow.engine.ts       # State Machine & Transition Rules
    ¦   +-- application.service.ts   # CRUD, Optimistic Locking, Filters
    ¦   +-- customer.service.ts      # Customer CRUD & 360 Aggregates
    ¦   +-- work-item.service.ts     # Task Checklists & Status Updates
    ¦   +-- activity.service.ts      # Immutable Audit Log
    ¦   +-- external-sync.service.ts # Idempotent Mock Sync & Retries
    +-- api-helper.ts         # Standard Response Wrappers & Error Handlers
```

---

## 7. Data Model

### Entity-Relationship Diagram

```mermaid
erDiagram
    User ||--o{ Application : "assigned to"
    User ||--o{ WorkItem : "assigned to"
    User ||--o{ Activity : "performs"
    Team ||--o{ User : "contains"
    Team ||--o{ Application : "handles"
    Customer ||--o{ Application : "owns"
    Application ||--o{ WorkItem : "contains"
    Application ||--o{ Activity : "logs"
    Application ||--o{ SyncRecord : "synchronizes"

    User {
        string id PK
        string name
        string email UK
        string passwordHash
        string role
        string teamId FK
        datetime createdAt
    }

    Team {
        string id PK
        string name UK
        string description
    }

    Customer {
        string id PK
        string firstName
        string lastName
        string email UK
        string phone
        string address
        string company
        datetime createdAt
    }

    Application {
        string id PK "e.g. APP-2026-0001"
        string customerId FK
        string title
        string type
        string description
        string status "NEW|WAITING_INFO|IN_PROGRESS|UNDER_REVIEW|COMPLETED"
        string priority "LOW|MEDIUM|HIGH|URGENT"
        string assignedUserId FK
        string teamId FK
        int version "Optimistic Lock"
        datetime createdAt
        datetime completedAt
    }

    WorkItem {
        string id PK
        string applicationId FK
        string title
        string description
        string assignedUserId FK
        string status "TODO|IN_PROGRESS|COMPLETED"
        string priority
        datetime dueDate
        datetime completedAt
    }

    Activity {
        string id PK
        string applicationId FK
        string userId FK
        string action
        string fieldChanged
        string oldValue
        string newValue
        string notes
        datetime createdAt
    }

    SyncRecord {
        string id PK
        string applicationId FK
        string idempotencyKey UK
        string status "PENDING|SYNCED|FAILED"
        int attemptCount
        string lastError
        datetime lastAttemptedAt
        string externalReference
        string payload
    }
```

---

## 8. Workflow

### Valid State Transitions

```
                 +---------------+
                 ¦      NEW      ¦
                 +---------------+
                     ¦       ¦
       +-------------+       +--------------+
       ?                                    ?
+---------------------------+         +--------------+
¦  WAITING_FOR_INFORMATION  ¦--------?¦ IN_PROGRESS  ¦
+---------------------------+         +--------------+
       ?                                     ¦
       +-------------------------------------¦
                                             ?
                                      +--------------+
                                      ¦ UNDER_REVIEW ¦
                                      +--------------+
                                             ¦
                                             ?
                                      +--------------+
                                      ¦  COMPLETED   ¦ --? [Triggers Asynchronous Sync]
                                      +--------------+
```

### Transition Map & Rules

| Current Status | Allowed Next Statuses | Notes |
|---|---|---|
| `NEW` | `WAITING_FOR_INFORMATION`, `IN_PROGRESS` | Initial intake state |
| `WAITING_FOR_INFORMATION` | `IN_PROGRESS` | Resumed once customer submits documents |
| `IN_PROGRESS` | `WAITING_FOR_INFORMATION`, `UNDER_REVIEW` | Active investigation/processing |
| `UNDER_REVIEW` | `IN_PROGRESS`, `COMPLETED` | Managerial review / sign-off |
| `COMPLETED` | *None* (Terminal State) | Sealed record; triggers external integration |

- **Reopening**: Completed applications are in a terminal state. Reopening or arbitrary transitions are rejected at the API level with `422 Unprocessable Entity`.
- **Enforcement**: Validated in `WorkflowEngine.validateTransition` on the backend, not just in UI dropdowns.

---

## 9. Authentication & Authorization

### RBAC Matrix

| Capability | Administrator | Manager | Executive |
|---|---|---|---|
| **View Applications** | All Applications | Team Applications & Unassigned | Only Applications Assigned to Self |
| **Create Application** | Yes | Yes | Yes |
| **Edit Application Details** | Yes | Team Scope | Assigned Only |
| **Assign / Reassign Case** | Across Any User/Team | Within Own Team Only | No |
| **Advance Workflow Status** | Yes (Valid Transitions) | Team Scope | Assigned Cases Only |
| **Manage Work Items** | Full | Team Scope | Assigned Cases Only |
| **Customer Management** | Full CRUD | Full CRUD | View & Register |
| **Retry External Sync** | Yes | Team Scope | No |
| **User Directory** | Full | Team View | Profile Only |

- Authorization is enforced by `RbacGuard` and `requireAuth`/`requireRole` helpers in every API route handler.

---

## 10. External Integration

When an application transitions to `COMPLETED`:
1. **Asynchronous Non-Blocking Execution**: The status transition commits to the database immediately; external sync executes in a separate decoupled workflow.
2. **Failure Isolation Guarantee**: External network or partner service failures **do not roll back or block application completion**.
3. **Idempotency Key**: Generated as `IDEMP-<AppId>-v<version>`. Duplicate requests are deduplicated by a unique database constraint.
4. **Failure Tracking**: The `SyncRecord` stores `attemptCount`, `lastError`, `lastAttemptedAt`, and `status = FAILED`.
5. **Retry Mechanism**: Administrators and Managers can trigger the retry endpoint (`POST /api/sync/:id/retry`) directly from the UI with 1 click.

---

## 11. Edge Cases

### 1. Concurrent Updates (Optimistic Concurrency Locking)
- Every application record contains an integer `version` field.
- When an update is submitted, the client sends its current `version`.
- If another user updated the application in the interim, the version does not match. The API returns `409 Conflict` (`CONCURRENCY_CONFLICT`), and the UI offers an instant "Reload Latest State" prompt.

### 2. Unauthorized Actions
- Backend guards reject unauthorized attempts with `401 Unauthorized` or `403 Forbidden` JSON responses.

### 3. Invalid Workflow Transitions
- Attempting to skip states (e.g. `NEW -> COMPLETED`) is rejected with `422 Unprocessable Entity` detailing permitted transitions.

### 4. External Partner Downtime
- Handled gracefully via `SyncRecord` failure tracking and retry endpoints without degrading core application performance.

### 5. Duplicate Requests
- Idempotency keys prevent duplicate records from being created in the mock external clearing house.

---

## 12. Assumptions & Trade-offs

- **SQLite via Prisma**: Chosen to guarantee zero-friction local execution for the reviewer without external database prerequisites. Can be switched to PostgreSQL simply by changing the Prisma datasource provider.
- **Stateless JWT in HTTP-Only Cookies**: Balances security with easy local testing without requiring a dedicated Redis session store.
- **In-Memory/Database Decoupled Sync**: Avoids adding an external message broker (RabbitMQ/Kafka) for the assessment scope while preserving decoupling and retry capabilities.

---

## 13. Incomplete Features

- **File / Document Upload**: Simulated via metadata descriptions and work items. In production, this would integrate with Amazon S3 / GCP Cloud Storage with pre-signed upload URLs.
- **Automated Cron Retry Worker**: Currently, retries can be triggered manually or via API. In production, a background cron or BullMQ worker would automatically retry `FAILED` records with exponential backoff.

---

## 14. Production Considerations

1. **Background Job Queue**: Integrate BullMQ + Redis for background sync processing and email notifications.
2. **Distributed Tracing & Monitoring**: Integrate OpenTelemetry and Sentry for error reporting and latency tracking.
3. **Rate Limiting**: Add Redis-backed token bucket rate limiters to authentication and public API endpoints.
4. **Database Scaling**: Deploy PostgreSQL with Read Replicas and connection pooling (Prisma Accelerate / PgBouncer).
5. **CI/CD Pipeline**: GitHub Actions running linting, database migrations, and unit/integration test suites on every pull request.

---

## 15. Automated Testing

Run the test suite:
```bash
npm test
```

### Test Coverage:
- **Workflow State Machine Tests**: Valid transitions, invalid transitions, and terminal state enforcement.
- **RBAC & Authorization Tests**: Admin, Manager, and Executive permission matrices and team isolation.
- **Optimistic Concurrency Control Tests**: Version increment validation and stale update conflict rejection (HTTP 409).
- **External Sync & Idempotency Tests**: Deterministic idempotency keys, sync execution, and retry mechanics.

**Result: 100% Pass Rate (33+ assertions passing).**

---

## 16. AI and Tools Used

### AI Tools:
- **Google DeepMind Antigravity / Gemini 3.7 Flash**

### Used For:
- Architecture design and schema planning
- Boilerplate generation and unit test suite creation
- UI component implementation and responsive Tailwind styling
- Technical documentation authoring

*All generated code was reviewed, adapted, tested, and integrated manually.*
