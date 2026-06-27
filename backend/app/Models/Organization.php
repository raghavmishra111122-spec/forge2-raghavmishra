<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[\Illuminate\Database\Eloquent\Attributes\Fillable(['name'])]
class Organization extends Model
{
    /**
     * The users that belong to the organization.
     */
    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    /**
     * The tickets that belong to the organization.
     */
    public function tickets(): HasMany
    {
        return $this->hasMany(Ticket::class);
    }
}