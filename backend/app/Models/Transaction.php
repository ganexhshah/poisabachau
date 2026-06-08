<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Attributes\Fillable;

#[Fillable([
    'user_id',
    'account_id',
    'category_id',
    'type',
    'amount',
    'date',
    'time',
    'description',
    'attachment',
    'transfer_to_account_id'
])]
class Transaction extends Model
{
    use HasFactory;

    protected $casts = [
        'amount' => 'decimal:2',
        'date' => 'date',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function account(): BelongsTo
    {
        return $this->belongsTo(Account::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function transferToAccount(): BelongsTo
    {
        return $this->belongsTo(Account::class, 'transfer_to_account_id');
    }

    protected static function booted(): void
    {
        static::saved(function (self $transaction) {
            \Illuminate\Support\Facades\Cache::forget("user_{$transaction->user_id}_dashboard_summary");
            \Illuminate\Support\Facades\Cache::forget("user_{$transaction->user_id}_stats_income");
            \Illuminate\Support\Facades\Cache::forget("user_{$transaction->user_id}_stats_expense");
            \Illuminate\Support\Facades\Cache::forget("user_{$transaction->user_id}_stats_saving");
        });

        static::deleted(function (self $transaction) {
            \Illuminate\Support\Facades\Cache::forget("user_{$transaction->user_id}_dashboard_summary");
            \Illuminate\Support\Facades\Cache::forget("user_{$transaction->user_id}_stats_income");
            \Illuminate\Support\Facades\Cache::forget("user_{$transaction->user_id}_stats_expense");
            \Illuminate\Support\Facades\Cache::forget("user_{$transaction->user_id}_stats_saving");
        });
    }
}

