# Sprint 01 -- PulseDesk Multi-Tenant Core

Goal: Build the core multi-tenant support desk backend with authentication and ticket management.

Models: Hermes=deepseek/deepseek-v4-pro, OpenClaw=z-ai/glm-5.1

## Issues
- [x] #1 Setup Laravel 11 project structure with multi-tenant database schema
- [x] #2 Implement User, Role, Organization models with relationships
- [x] #3 Create Ticket, TicketReply, Tag models with tenant scoping
- [x] #4 Implement Sanctum authentication (login, register, token management)
- [x] #5 Build TicketController with CRUD operations
- [x] #6 Setup database seeder with demo data (20 tickets, 15 users)
- [x] #7 Configure API routes with proper middleware

## Outcome
- Shipped:
  - Complete Laravel backend with multi-tenant architecture
  - Authentication system using Sanctum tokens
  - Ticket management API with filtering and pagination
  - Database migrations and seeders
  - Organization-based data scoping
- Slipped / moved to next sprint:
  - Frontend React UI (moved to Sprint 02)
  - SLA policy management (moved to Sprint 02)
  - Activity logging (moved to Sprint 02)
- PRs: #1, #2, #3 (merged by human)

## Technical Decisions
- Chose Laravel Sanctum for simple token-based authentication over session-based auth
- Implemented organization_id on all tenant-specific tables for multi-tenancy
- Used SQLite for development (MySQL 8 configured for production)
- Status enum: open, pending, resolved, closed
- Priority enum: low, medium, high, urgent