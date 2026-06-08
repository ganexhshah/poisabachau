<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Attributes\Fillable;

#[Fillable([
    'user_id',
    'type',
    'name',
    'balance',
    'account_number',
    'holder_name',
    'color',
    'icon',
    'description',
    'include_in_reports',
    'opening_balance_date'
])]
class Account extends Model
{
    use HasFactory;

    protected $casts = [
        'balance' => 'decimal:2',
        'include_in_reports' => 'boolean',
        'opening_balance_date' => 'date',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }

    protected static function booted(): void
    {
        static::saved(function (self $account) {
            \Illuminate\Support\Facades\Cache::forget("user_{$account->user_id}_dashboard_summary");
        });

        static::deleted(function (self $account) {
            \Illuminate\Support\Facades\Cache::forget("user_{$account->user_id}_dashboard_summary");
        });
    }
}

