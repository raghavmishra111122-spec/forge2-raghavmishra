<?php

namespace Database\Seeders;

use App\Models\Organization;
use App\Models\Role;
use App\Models\Tag;
use App\Models\Ticket;
use App\Models\TicketReply;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Create Roles
        $adminRole = Role::create(['name' => 'admin']);
        $agentRole = Role::create(['name' => 'agent']);
        $customerRole = Role::create(['name' => 'customer']);

        $this->command->info('Roles created: admin, agent, customer');

        // 2. Create Organization
        $organization = Organization::create(['name' => 'NMG Technologies']);

        $this->command->info('Organization created: NMG Technologies');

        // 3. Create Users
        $users = [];

        // 1 Admin
        $users[] = User::create([
            'name' => 'Admin User',
            'email' => 'admin@nmg.com',
            'password' => Hash::make('password'),
            'role_id' => $adminRole->id,
            'organization_id' => $organization->id,
        ]);

        // 2 Agents
        $users[] = User::create([
            'name' => 'Agent One',
            'email' => 'agent1@nmg.com',
            'password' => Hash::make('password'),
            'role_id' => $agentRole->id,
            'organization_id' => $organization->id,
        ]);

        $users[] = User::create([
            'name' => 'Agent Two',
            'email' => 'agent2@nmg.com',
            'password' => Hash::make('password'),
            'role_id' => $agentRole->id,
            'organization_id' => $organization->id,
        ]);

        // Additional Agents (3 more)
        $users[] = User::create([
            'name' => 'Sarah Johnson',
            'email' => 'agent3@nmg.com',
            'password' => Hash::make('password'),
            'role_id' => $agentRole->id,
            'organization_id' => $organization->id,
        ]);

        $users[] = User::create([
            'name' => 'Mike Chen',
            'email' => 'agent4@nmg.com',
            'password' => Hash::make('password'),
            'role_id' => $agentRole->id,
            'organization_id' => $organization->id,
        ]);

        $users[] = User::create([
            'name' => 'Priya Patel',
            'email' => 'agent5@nmg.com',
            'password' => Hash::make('password'),
            'role_id' => $agentRole->id,
            'organization_id' => $organization->id,
        ]);

        $users[] = User::create([
            'name' => 'Alex Thompson',
            'email' => 'agent6@nmg.com',
            'password' => Hash::make('password'),
            'role_id' => $agentRole->id,
            'organization_id' => $organization->id,
        ]);

        $users[] = User::create([
            'name' => 'Jordan Lee',
            'email' => 'agent7@nmg.com',
            'password' => Hash::make('password'),
            'role_id' => $agentRole->id,
            'organization_id' => $organization->id,
        ]);

        // 2 Customers
        $users[] = User::create([
            'name' => 'Customer One',
            'email' => 'customer1@nmg.com',
            'password' => Hash::make('password'),
            'role_id' => $customerRole->id,
            'organization_id' => $organization->id,
        ]);

        $users[] = User::create([
            'name' => 'Customer Two',
            'email' => 'customer2@nmg.com',
            'password' => Hash::make('password'),
            'role_id' => $customerRole->id,
            'organization_id' => $organization->id,
        ]);

        // Additional Customers (5 more)
        $users[] = User::create([
            'name' => 'David Smith',
            'email' => 'customer3@nmg.com',
            'password' => Hash::make('password'),
            'role_id' => $customerRole->id,
            'organization_id' => $organization->id,
        ]);

        $users[] = User::create([
            'name' => 'Emma Wilson',
            'email' => 'customer4@nmg.com',
            'password' => Hash::make('password'),
            'role_id' => $customerRole->id,
            'organization_id' => $organization->id,
        ]);

        $users[] = User::create([
            'name' => 'James Brown',
            'email' => 'customer5@nmg.com',
            'password' => Hash::make('password'),
            'role_id' => $customerRole->id,
            'organization_id' => $organization->id,
        ]);

        $users[] = User::create([
            'name' => 'Aisha Rahman',
            'email' => 'customer6@nmg.com',
            'password' => Hash::make('password'),
            'role_id' => $customerRole->id,
            'organization_id' => $organization->id,
        ]);

        $users[] = User::create([
            'name' => 'Carlos Lopez',
            'email' => 'customer7@nmg.com',
            'password' => Hash::make('password'),
            'role_id' => $customerRole->id,
            'organization_id' => $organization->id,
        ]);

        $this->command->info('Users created: 1 admin, 7 agents, 7 customers');

        // 4. Create Tags
        $tags = [
            Tag::create(['name' => 'bug']),
            Tag::create(['name' => 'feature']),
            Tag::create(['name' => 'billing']),
            Tag::create(['name' => 'support']),
            Tag::create(['name' => 'urgent']),
        ];

        $this->command->info('Tags created: bug, feature, billing, support, urgent');

        // 5. Create 20 Tickets
        $statuses = ['open', 'pending', 'resolved', 'closed'];
        $priorities = ['low', 'medium', 'high', 'urgent'];
        $ticketSubjects = [
            'Login page not responding',
            'Feature request: Dark mode',
            'Billing issue: Double charged',
            'Dashboard loading slowly',
            'API rate limit errors',
            'Password reset not working',
            'Need export to CSV functionality',
            'Mobile app crashes on iOS',
            'Email notifications delayed',
            'Profile picture upload fails',
            'Search functionality broken',
            'Two-factor authentication setup',
            'Account deletion request',
            'Integration with Slack needed',
            'Payment gateway error',
            'User role permissions not working',
            'Report generation timeout',
            'Data export formatting issue',
            'Calendar sync not updating',
            'File upload size limit exceeded',
            'OAuth authentication failing',
            'Database connection errors',
            'Cache invalidation problem',
            'WebSocket connection drops',
            'Cron job not executing',
            'Third-party API downtime',
        ];

        $requesters = [$users[3], $users[4], $users[10], $users[11], $users[12], $users[13], $users[14]]; // customer1-7
        $agents = [$users[1], $users[2], $users[5], $users[6], $users[7], $users[8], $users[9]]; // agent1-7

        for ($i = 1; $i <= 20; $i++) {
            $requester = $requesters[array_rand($requesters)];
            $assignee = (rand(0, 1) === 1) ? $agents[array_rand($agents)] : null;

            // Pick a random subject from the pool or use Ticket #i format
            $useDynamicFormat = rand(0, 1) === 1;
            if ($useDynamicFormat) {
                $subjectName = $ticketSubjects[array_rand($ticketSubjects)];
                $subject = "Ticket #{$i}: {$subjectName}";
            } else {
                $subject = $ticketSubjects[array_rand($ticketSubjects)];
            }

            $ticket = Ticket::create([
                'subject' => $subject,
                'description' => "This is a detailed description for {$subject}. The user is experiencing this issue and needs assistance. Please investigate and provide a resolution.",
                'status' => $statuses[array_rand($statuses)],
                'priority' => $priorities[array_rand($priorities)],
                'requester_id' => $requester->id,
                'assignee_id' => $assignee?->id,
                'organization_id' => $organization->id,
            ]);

            // Attach random tags to ticket
            $numTags = rand(1, 3);
            $ticketTags = [];
            for ($j = 0; $j < $numTags; $j++) {
                $tag = $tags[array_rand($tags)];
                if (!in_array($tag->id, $ticketTags)) {
                    $ticketTags[] = $tag->id;
                }
            }
            $ticket->tags()->attach($ticketTags);

            // Add replies (some public, some internal)
            $numReplies = rand(1, 4);
            $replyAuthors = array_merge([$requester], $agents);

            for ($j = 0; $j < $numReplies; $j++) {
                $author = $replyAuthors[array_rand($replyAuthors)];
                $isInternal = (rand(0, 1) === 1);

                TicketReply::create([
                    'ticket_id' => $ticket->id,
                    'user_id' => $author->id,
                    'body' => $isInternal
                        ? "Internal note: Investigating the issue. Need to check logs and coordinate with the development team."
                        : "Thank you for your patience. We are looking into this matter and will update you shortly.",
                    'is_internal' => $isInternal,
                ]);
            }
        }

        $this->command->info('Created 20 tickets with random statuses, priorities, assignees, requesters, replies, and tags');
        $this->command->info('Database seeding completed successfully!');
    }
}