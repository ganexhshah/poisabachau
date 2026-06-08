<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Attributes\Fillable;

#[Fillable(['user_id', 'name', 'type', 'color', 'icon'])]
class Category extends Model
{
    use HasFactory;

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
        static::saved(function (self $category) {
            if ($category->user_id) {
                \Illuminate\Support\Facades\Cache::forget("user_{$category->user_id}_dashboard_summary");
            }
        });

        static::deleted(function (self $category) {
            if ($category->user_id) {
                \Illuminate\Support\Facades\Cache::forget("user_{$category->user_id}_dashboard_summary");
            }
        });
    }
}
