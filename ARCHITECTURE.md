# Architecture -- PulseDesk

## Multi-tenancy approach

### Tenant Scoping Strategy
Every tenant-specific record includes an `organization_id` field. The tenant is derived from the authenticated user's session - specifically, from the user's associated organization. This ensures that:

1. **Client-supplied IDs are never trusted** - We never accept `organization_id` from request parameters
2. **Automatic tenant isolation** - All queries automatically scope to the authenticated user's organization
3. **Security by default** - Users can only access data they're authorized to see

### Implementation

#### Model-Level Scoping
Each tenant-scoped model implements organization-based filtering:

```php
// Example: Ticket model
protected static function booted()
{
    static::addGlobalScope('organization', function ($query) {
        $user = auth()->user();
        if ($user && $user->organization_id) {
            $query->where('organization_id', $user->organization_id);
        }
    });
}
```

#### Middleware Approach
The authentication middleware ensures the user is authenticated before any tenant-scoped operations. This happens automatically via Laravel Sanctum's token-based authentication.

#### Policy Approach
Policies are used for more granular access control:
- **Admins** can access all tickets in their organization
- **Agents** can only access assigned tickets or tickets they created
- **Customers** can only access their own tickets

## Data model

### Core Tables
- **Organization** (tenant) - Multi-tenant root
  - id, name, created_at, updated_at

- **User** - belongs_to Organization
  - id, name, email, password, role_id, organization_id
  - roles: admin | agent | customer

- **Role** - User roles
  - id, name (admin, agent, customer)

- **Ticket** - Main entity
  - id, subject, description, status (open|pending|resolved|closed)
  - priority (low|medium|high|urgent)
  - requester_id, assignee_id, organization_id
  - sla_due_at, created_at, updated_at

- **TicketReply** - Comments on tickets
  - id, ticket_id, user_id, body, is_internal (bool)
  - created_at, updated_at

- **Tag** - Ticket categorization
  - id, name, created_at, updated_at

- **ticket_tag** - Many-to-many pivot
  - ticket_id, tag_id

### Future Tables (Should-tier)
- **SlaPolicy** (org_id, priority, response_minutes, resolution_minutes)
- **ActivityLog** (ticket_id, actor_id, action, meta, created_at)

## API routes

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| POST | /api/register | - | Create new user account |
| POST | /api/login | - | Returns Sanctum token |
| GET | /api/me | auth | Get authenticated user details |
| GET | /api/tickets | auth | List tickets (tenant-scoped, filterable, paginated) |
| POST | /api/tickets | auth | Create new ticket |
| GET | /api/tickets/{id} | auth | Get single ticket with relations |
| PUT | /api/tickets/{id} | agent/admin | Update ticket |
| POST | /api/tickets/{id}/claim | agent/admin | Claim unassigned ticket |
| POST | /api/tickets/{id}/assign | agent/admin | Assign to specific agent |
| GET | /api/tickets/{id}/replies | auth | Get ticket replies |
| POST | /api/tickets/{id}/replies | auth | Add reply (public or internal) |

## Key decisions

### Backend Decisions
1. **Laravel Sanctum over Passport** - Simpler token-based auth, no OAuth complexity needed
2. **SQLite for development, MySQL for production** - SQLite for quick iteration, MySQL for compliance
3. **Status enum** - Fixed set: open, pending, resolved, closed
4. **Priority enum** - Fixed set: low, medium, high, urgent
5. **Separate TicketReply model** - Allows internal notes vs public replies
6. **Tag pivot table** - Many-to-many relationship for flexibility

### Frontend Decisions
1. **React 19** - Latest features and performance improvements
2. **Vite** - Fast HMR and optimized production builds
3. **Tailwind CSS** - Rapid styling with consistent design system
4. **LocalStorage for tokens** - Simple client-side token persistence
5. **CSS Custom Properties** - Enables seamless theme switching
6. **Lucide React** - Consistent, modern icon set

### Architecture Decisions
1. **Single codebase for all tenants** - Shared Laravel application with database scoping
2. **Token-based auth** - Stateless, scalable, works with SPAs
3. **RESTful API design** - Standard HTTP methods and status codes
4. **Pagination on backend** - Reduces data transfer, better performance
5. **CORS enabled** - Frontend can be served separately

### Security Decisions
1. **Never trust client-supplied organization_id** - Always derive from auth
2. **Token expiration** - Tokens have configurable expiration
3. **CSRF disabled for API** - Token-based auth doesn't need CSRF
4. **Input validation** - Laravel validation rules on all inputs
5. **SQL injection protection** - Eloquent ORM prevents SQL injection