<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Attributes\Fillable;

#[Fillable([
    'user_id',
    'name',
    'provider',
    'type',
    'is_paid',
    'date',
    'time',
    'amount',
    'category_id',
    'account_id',
    'reminder',
    'repeat_event',
    'priority',
    'description',
    'attachment'
])]
class CalendarEvent extends Model
{
    use HasFactory;

    protected $casts = [
        'amount' => 'decimal:2',
        'date' => 'date',
        'is_paid' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function account(): BelongsTo
    {
        return $this->belongsTo(Account::class);
    }
}
