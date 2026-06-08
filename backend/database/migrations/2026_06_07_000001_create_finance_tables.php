<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Categories Table (system default + user specific)
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->onDelete('cascade');
            $table->string('name');
            $table->string('type'); // income, expense, saving, credit, both
            $table->string('color')->nullable();
            $table->string('icon')->nullable();
            $table->timestamps();
        });

        // 2. Accounts Table
        Schema::create('accounts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('type'); // Cash, Bank Account, eSewa, Khalti, ConnectIPS, Wallet, Credit Card, Other
            $table->string('name');
            $table->decimal('balance', 15, 2)->default(0.00);
            $table->string('account_number')->nullable();
            $table->string('holder_name')->nullable();
            $table->string('color')->nullable(); // e.g. #4CAF50 or green
            $table->string('icon')->nullable(); // e.g. bank, cash
            $table->text('description')->nullable();
            $table->boolean('include_in_reports')->default(true);
            $table->date('opening_balance_date');
            $table->timestamps();
        });

        // 3. Transactions Table
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('account_id')->constrained()->onDelete('cascade');
            $table->foreignId('category_id')->nullable()->constrained()->onDelete('set null');
            $table->string('type'); // income, expense, saving, credit_given, credit_taken, transfer
            $table->decimal('amount', 15, 2);
            $table->date('date');
            $table->time('time')->nullable();
            $table->text('description')->nullable();
            $table->string('attachment')->nullable(); // cloudflare R2 key/url
            $table->foreignId('transfer_to_account_id')->nullable()->constrained('accounts')->onDelete('cascade');
            $table->timestamps();
        });

        // 4. Goals Table
        Schema::create('goals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('name');
            $table->string('category'); // Education, Travel, Vehicle, Home, etc.
            $table->decimal('target_amount', 15, 2);
            $table->decimal('initial_deposit', 15, 2)->default(0.00);
            $table->decimal('current_amount', 15, 2)->default(0.00);
            $table->date('target_date');
            $table->foreignId('account_id')->nullable()->constrained('accounts')->onDelete('set null');
            $table->decimal('monthly_saving_target', 15, 2)->default(0.00);
            $table->string('priority')->default('medium'); // high, medium, low
            $table->string('icon')->nullable();
            $table->text('description')->nullable();
            $table->string('image_path')->nullable(); // cloudflare R2 goal photo path
            $table->timestamps();
        });

        // 5. Calendar Events Table
        Schema::create('calendar_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('name');
            $table->string('type'); // Bill, Income, Expense, Savings, etc.
            $table->date('date');
            $table->time('time')->nullable();
            $table->decimal('amount', 15, 2)->nullable();
            $table->foreignId('category_id')->nullable()->constrained()->onDelete('set null');
            $table->foreignId('account_id')->nullable()->constrained('accounts')->onDelete('set null');
            $table->string('reminder')->nullable(); // same_day, 1_day_before, 3_days_before, etc.
            $table->string('repeat_event')->default('no_repeat'); // daily, weekly, monthly, yearly
            $table->string('priority')->default('medium'); // low, medium, high
            $table->text('description')->nullable();
            $table->string('attachment')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('calendar_events');
        Schema::dropIfExists('goals');
        Schema::dropIfExists('transactions');
        Schema::dropIfExists('accounts');
        Schema::dropIfExists('categories');
    }
};
