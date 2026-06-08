<?php

namespace Database\Seeders;

use App\Models\Account;
use App\Models\Category;
use App\Models\User;
use App\Models\Goal;
use App\Models\Transaction;
use App\Models\CalendarEvent;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Seed System-wide Categories (user_id is null)
        $categories = [
            // Expenses
            ['name' => 'Food & Dining', 'type' => 'expense', 'color' => '#f87171', 'icon' => '🍔'],
            ['name' => 'Transport', 'type' => 'expense', 'color' => '#60a5fa', 'icon' => '🚗'],
            ['name' => 'Utilities & Bills', 'type' => 'expense', 'color' => '#fbbf24', 'icon' => '💡'],
            ['name' => 'Gadgets & Electronics', 'type' => 'expense', 'color' => '#ec4899', 'icon' => '💻'],
            ['name' => 'Education', 'type' => 'expense', 'color' => '#a78bfa', 'icon' => '🎓'],
            ['name' => 'Travel & Leisure', 'type' => 'expense', 'color' => '#38bdf8', 'icon' => '✈️'],
            ['name' => 'Health & Medical', 'type' => 'expense', 'color' => '#f43f5e', 'icon' => '🏥'],
            ['name' => 'Shopping', 'type' => 'expense', 'color' => '#fb7185', 'icon' => '🛍️'],
            ['name' => 'Other Expense', 'type' => 'expense', 'color' => '#94a3b8', 'icon' => '💸'],

            // Income
            ['name' => 'Salary', 'type' => 'income', 'color' => '#34d399', 'icon' => '💰'],
            ['name' => 'Freelance / Business', 'type' => 'income', 'color' => '#059669', 'icon' => '📈'],
            ['name' => 'Investment Yield', 'type' => 'income', 'color' => '#10b981', 'icon' => '🪙'],
            ['name' => 'Other Income', 'type' => 'income', 'color' => '#6b7280', 'icon' => '💵'],

            // Savings / Credit
            ['name' => 'Savings Deposit', 'type' => 'saving', 'color' => '#14b8a6', 'icon' => '🐖'],
            ['name' => 'Credit Collection', 'type' => 'credit', 'color' => '#f59e0b', 'icon' => '🤝'],
            ['name' => 'Credit Repayment', 'type' => 'credit', 'color' => '#ef4444', 'icon' => '💳'],
        ];

        foreach ($categories as $cat) {
            Category::updateOrCreate(
                ['name' => $cat['name'], 'type' => $cat['type'], 'user_id' => null],
                ['color' => $cat['color'], 'icon' => $cat['icon']]
            );
        }

        // 2. Create the default developer/test user
        $user = User::updateOrCreate(
            ['email' => 'ganesh@example.com'],
            [
                'name' => 'Ganesh Shah',
                'password' => Hash::make('password'),
            ]
        );

        // Clear existing user data to start fresh
        $user->accounts()->delete();
        $user->goals()->delete();
        $user->transactions()->delete();
        $user->calendarEvents()->delete();

        // 3. Seed Accounts
        $bankAccount = $user->accounts()->create([
            'type' => 'Bank Account',
            'name' => 'Siddhartha Bank',
            'balance' => 250000.00,
            'account_number' => 'SBIT12349876',
            'holder_name' => 'Ganesh Sahu',
            'color' => 'blue',
            'icon' => 'bank',
            'description' => 'Primary savings bank account',
            'include_in_reports' => true,
            'opening_balance_date' => '2026-01-01',
        ]);

        $cashAccount = $user->accounts()->create([
            'type' => 'Cash',
            'name' => 'Cash in Hand',
            'balance' => 1500.00,
            'color' => 'green',
            'icon' => 'cash',
            'description' => 'Cash wallet',
            'include_in_reports' => true,
            'opening_balance_date' => '2026-01-01',
        ]);

        $esewaAccount = $user->accounts()->create([
            'type' => 'eSewa',
            'name' => 'eSewa Personal',
            'balance' => 45000.00,
            'account_number' => '9841234567',
            'holder_name' => 'Ganesh Shah',
            'color' => 'green',
            'icon' => 'esewa',
            'description' => 'Primary mobile wallet',
            'include_in_reports' => true,
            'opening_balance_date' => '2026-01-01',
        ]);

        $khaltiAccount = $user->accounts()->create([
            'type' => 'Khalti',
            'name' => 'Khalti Wallet',
            'balance' => 10000.00,
            'account_number' => '9841234567',
            'color' => 'purple',
            'icon' => 'khalti',
            'description' => 'Secondary wallet for utility bills',
            'include_in_reports' => true,
            'opening_balance_date' => '2026-01-01',
        ]);

        // 4. Seed Goals
        $laptopGoal = $user->goals()->create([
            'name' => 'Buy New Laptop',
            'category' => 'Gadget',
            'target_amount' => 150000.00,
            'initial_deposit' => 20000.00,
            'current_amount' => 50000.00,
            'target_date' => '2026-12-31',
            'account_id' => $bankAccount->id,
            'monthly_saving_target' => 10000.00,
            'priority' => 'medium',
            'icon' => 'laptop',
            'description' => 'Save for high performance laptop',
        ]);

        $studyGoal = $user->goals()->create([
            'name' => 'Study Abroad',
            'category' => 'Education',
            'target_amount' => 2000000.00,
            'initial_deposit' => 50000.00,
            'current_amount' => 150000.00,
            'target_date' => '2027-12-31',
            'account_id' => $bankAccount->id,
            'monthly_saving_target' => 80000.00,
            'priority' => 'high',
            'icon' => 'education',
            'description' => 'Master degree tuition fees savings',
        ]);

        // 5. Seed Transactions
        // Salary income
        $salaryCat = Category::where('name', 'Salary')->first();
        $foodCat = Category::where('name', 'Food & Dining')->first();
        $utilityCat = Category::where('name', 'Utilities & Bills')->first();
        $savingCat = Category::where('name', 'Savings Deposit')->first();

        // Incomes
        $user->transactions()->create([
            'account_id' => $bankAccount->id,
            'category_id' => $salaryCat->id,
            'type' => 'income',
            'amount' => 120000.00,
            'date' => '2026-05-01',
            'time' => '10:00:00',
            'description' => 'May Month Salary',
        ]);

        $user->transactions()->create([
            'account_id' => $bankAccount->id,
            'category_id' => $salaryCat->id,
            'type' => 'income',
            'amount' => 120000.00,
            'date' => '2026-06-01',
            'time' => '10:00:00',
            'description' => 'June Month Salary',
        ]);

        // Expenses
        $user->transactions()->create([
            'account_id' => $cashAccount->id,
            'category_id' => $foodCat->id,
            'type' => 'expense',
            'amount' => 1500.00,
            'date' => '2026-06-02',
            'time' => '19:30:00',
            'description' => 'Dinner with friends',
        ]);

        $user->transactions()->create([
            'account_id' => $esewaAccount->id,
            'category_id' => $utilityCat->id,
            'type' => 'expense',
            'amount' => 2500.00,
            'date' => '2026-06-03',
            'time' => '11:00:00',
            'description' => 'Electricity & Internet Bill',
        ]);

        // Savings Goal deposits
        $user->transactions()->create([
            'account_id' => $bankAccount->id,
            'category_id' => $savingCat->id,
            'type' => 'saving',
            'amount' => 30000.00,
            'date' => '2026-06-04',
            'time' => '15:00:00',
            'description' => 'Deposit to Laptop Savings Goal',
        ]);

        // Transfers
        $user->transactions()->create([
            'account_id' => $bankAccount->id,
            'type' => 'transfer',
            'amount' => 20000.00,
            'date' => '2026-06-05',
            'time' => '12:00:00',
            'description' => 'Transfer Bank to eSewa wallet',
            'transfer_to_account_id' => $esewaAccount->id,
        ]);

        // 6. Seed Calendar Events
        $user->calendarEvents()->create([
            'name' => 'Electricity Bill Payment',
            'type' => 'Bill',
            'date' => '2026-06-15',
            'time' => '10:00:00',
            'amount' => 1250.00,
            'category_id' => $utilityCat->id,
            'account_id' => $esewaAccount->id,
            'reminder' => '1 Day Before',
            'repeat_event' => 'Monthly',
            'priority' => 'high',
            'description' => 'Pay monthly electricity bill via eSewa',
        ]);

        $user->calendarEvents()->create([
            'name' => 'Office Laptop Goal Reminder',
            'type' => 'Goal Reminder',
            'date' => '2026-06-25',
            'time' => '09:00:00',
            'amount' => 10000.00,
            'account_id' => $bankAccount->id,
            'reminder' => 'Same Day',
            'repeat_event' => 'Monthly',
            'priority' => 'medium',
            'description' => 'Monthly deposit reminder for Buying New Laptop',
        ]);
    }
}
