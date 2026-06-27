# Evidence Screenshots

This folder contains screenshots demonstrating the PulseDesk application functionality.

## Required Screenshots

### 1. Login Screen (`login.png`)
- Shows the login form with email/password fields
- Theme toggle visible
- "Welcome back" header

### 2. Dashboard - Ticket Grid (`dashboard-tickets.png`)
- Shows ticket cards in grid layout
- KPI cards (Active Tickets, Resolved/Closed, SLA Breach Rate)
- Filter bar with search and dropdowns
- Multiple tickets visible

### 3. Dashboard - Dark Mode (`dashboard-dark.png`)
- Same view as above but in dark theme
- Demonstrates theme toggle functionality

### 4. Ticket Details View (`ticket-details.png`)
- Shows individual ticket with replies
- Internal note vs public reply distinction
- SLA countdown timer visible

### 5. Create Ticket Modal (`create-ticket.png`)
- Shows the create ticket form
- Priority and assignee selection visible

### 6. Admin Panel (`admin-panel.png`)
- Shows admin-specific overview
- Role distribution and agent queue claims

### 7. Mobile View (`mobile-view.png`)
- Responsive layout on mobile screen
- Shows proper mobile styling

## How to Generate Screenshots

1. Run both frontend and backend:
   ```bash
   # Terminal 1 - Backend
   cd backend
   php artisan serve

   # Terminal 2 - Frontend
   cd frontend
   npm run dev
   ```

2. Navigate to http://localhost:5173

3. Log in with `admin@nmg.com` / `password`

4. Take screenshots of each view described above

5. Save images with filenames matching this README

## CI Screenshot (`ci-run.png`)

Screenshot from GitHub Actions showing:
- Green checkmarks for both jobs
- "Backend Tests" and "Frontend Build" successful
- Workflow run completed

## Agent Running Screenshots (`agents-running.png`)

Screenshot showing:
- Terminal with Hermes running
- Slack integration showing messages in #sprint-main
- OpenClaw executing code changes