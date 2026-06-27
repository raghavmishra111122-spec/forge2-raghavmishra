<?php

namespace App\Models;

use App\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[\Illuminate\Database\Eloquent\Attributes\Fillable(['subject', 'description', 'status', 'priority', 'requester_id', 'assignee_id', 'organization_id', 'sla_due_at'])]
class Ticket extends Model
{
    use BelongsToTenant;

    /**
     * The attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'sla_due_at' => 'datetime',
        ];
    }

    /**
     * Boot the model.
     */
    protected static function boot(): void
    {
        parent::boot();

        static::creating(function (Ticket $ticket) {
            if (empty($ticket->sla_due_at) && $ticket->priority) {
                $ticket->sla_due_at = $ticket->calculateSlaDueAt();
            }
        });
    }

    /**
     * Calculate the SLA due date based on priority.
     *
     * @return \Illuminate\Support\Carbon|null
     */
    public function calculateSlaDueAt(): ?\Illuminate\Support\Carbon
    {
        return match ($this->priority) {
            'urgent' => now()->addHours(2),
            'high' => now()->addHours(6),
            'medium' => now()->addHours(24),
            'low' => now()->addHours(72),
            default => null,
        };
    }

    /**
     * The user who requested the ticket.
     */
    public function requester(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requester_id');
    }

    /**
     * The user assigned to the ticket.
     */
    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assignee_id');
    }

    /**
     * The organization the ticket belongs to.
     */
    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    /**
     * The replies for the ticket.
     */
    public function replies(): HasMany
    {
        return $this->hasMany(TicketReply::class);
    }

    /**
     * The tags for the ticket.
     */
    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class, 'ticket_tag');
    }
}