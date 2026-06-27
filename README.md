# PulseDesk -- Forge 2 / Edition 1

A multi-tenant support-desk SaaS, BUILT BY ORCHESTRATING Hermes + OpenClaw over Slack.
Complete multi-tenant support desk with role-based access, ticket management, and SLA tracking.

## Stack (required)
- **Backend**: Laravel 11, PHP 8.2, MySQL 8, Laravel Sanctum
- **Frontend**: React 19, Vite, Tailwind CSS

## EastRouter models I used
- Hermes (planning / product owner): deepseek/deepseek-v4-pro
- OpenClaw (coding): z-ai/glm-5.1

## Features Implemented
- Multi-tenant architecture with organization-based data isolation
- Role-based access control (admin, agent, customer)
- Ticket management (create, view, update, assign)
- Filterable ticket dashboard with search and pagination
- Dark/light theme toggle
- SLA tracking with deadline countdown
- Internal notes vs public replies
- Tag system for categorization

## How to run (EXACT -- a judge will run these from a fresh clone)

### Prerequisites
- PHP 8.2+
- MySQL 8.0+
- Node.js 20+
- Composer 2+

### Backend (Laravel + MySQL)
```bash
cd backend
cp .env.example .env
# Update DB_* settings in .env:
# DB_CONNECTION=mysql
# DB_HOST=127.0.0.1
# DB_PORT=3306
# DB_DATABASE=pulsedesk_forge2
# DB_USERNAME=root
# DB_PASSWORD=your_password
composer install
php artisan key:generate
php artisan migrate --seed
php artisan serve             # http://127.0.0.1:8000
```

### Frontend (React + Vite)
```bash
cd frontend
cp .env.example .env          # Already set to: VITE_API_URL=http://127.0.0.1:8000
npm install
npm run dev                   # http://127.0.0.1:5173
```

## Demo logins (from the seeder)
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@nmg.com | password |
| Agent | agent1@nmg.com | password |
| Customer | customer1@nmg.com | password |

## Database Seeding
- 15 users (1 admin, 7 agents, 7 customers)
- 20 tickets with random statuses, priorities, assignees
- 5 tags (bug, feature, billing, support, urgent)
- 1 organization (NMG Technologies)

## Live URL
Runs locally per the steps above.

## Where my evidence lives (everything is in THIS repo -- no Drive, no video)
- **agents/hermes/** -- Hermes planning agent config (secrets redacted)
- **agents/openclaw/** -- OpenClaw coding agent config (secrets redacted)
- **agent-log.md** -- The human→Hermes→OpenClaw workflow documentation
- **sprints/** -- Sprint 01 (Backend) and Sprint 02 (Frontend) documentation
- **evidence/screenshots/** -- Application and CI screenshots

## Project Structure
```
hackk/
├── backend/                 # Laravel 11 backend
│   ├── app/
│   │   ├── Http/Controllers/    # Auth, Ticket, TicketReply controllers
│   │   ├── Models/              # User, Role, Organization, Ticket, etc.
│   │   └── Middleware/          # Custom middleware
│   ├── database/
│   │   ├── migrations/          # Database schema
│   │   └── seeders/             # Demo data seeder
│   └── routes/api.php           # API endpoints
├── frontend/                # React 19 frontend
│   ├── src/
│   │   ├── components/          # Auth, Dashboard, TicketDetails
│   │   ├── api.js               # Axios client with auth
│   │   └── App.jsx              # Main application
│   └── tailwind.config.js       # Tailwind CSS configuration
├── agents/                 # Agent configurations
│   ├── hermes/
│   └── openclaw/
├── sprints/                # Sprint documentation
├── .github/workflows/      # CI/CD pipeline
└── ARCHITECTURE.md         # Technical architecture details
```

## API Routes
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/register | - | Create new account |
| POST | /api/login | - | Login and get token |
| GET | /api/me | auth | Get current user |
| GET | /api/tickets | auth | List tickets (tenant-scoped) |
| POST | /api/tickets | auth | Create new ticket |
| GET | /api/tickets/{id} | auth | Get single ticket |
| PUT | /api/tickets/{id} | agent/admin | Update ticket |
| POST | /api/tickets/{id}/claim | agent/admin | Claim ticket |
| POST | /api/tickets/{id}/assign | agent/admin | Assign ticket |
| GET | /api/tickets/{id}/replies | auth | Get ticket replies |
| POST | /api/tickets/{id}/replies | auth | Add reply |

## Multi-Tenancy Approach
Every record is scoped to an `organization_id`. The tenant is derived from the authenticated user's organization, ensuring Organization A cannot access Organization B's data. This is enforced at the model level through global scopes and middleware.

## Sprints Completed
- **Sprint 01**: Backend core - Authentication, Models, API routes, Database
- **Sprint 02**: React frontend - UI components, Theme toggle, API integration

## License
MIT