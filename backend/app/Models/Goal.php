<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Attributes\Fillable;

#[Fillable([
    'user_id',
    'name',
    'category',
    'target_amount',
    'initial_deposit',
    'current_amount',
    'target_date',
    'account_id',
    'monthly_saving_target',
    'priority',
    'icon',
    'description',
    'image_path'
])]
class Goal extends Model
{
    use HasFactory;

    protected $casts = [
        'target_amount' => 'decimal:2',
        'initial_deposit' => 'decimal:2',
        'current_amount' => 'decimal:2',
        'monthly_saving_target' => 'decimal:2',
        'target_date' => 'date',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function account(): BelongsTo
    {
        return $this->belongsTo(Account::class);
    }

    protected static function booted(): void
    {
        static::saved(function (self $goal) {
            \Illuminate\Support\Facades\Cache::forget("user_{$goal->user_id}_dashboard_summary");
        });

        static::deleted(function (self $goal) {
            \Illuminate\Support\Facades\Cache::forget("user_{$goal->user_id}_dashboard_summary");
        });
    }
}

