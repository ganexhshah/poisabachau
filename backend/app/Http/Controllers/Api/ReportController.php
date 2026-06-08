<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;

class ReportController extends Controller
{
    public function dashboard(Request $request)
    {
        $user = $request->user();
        $cacheKey = "user_{$user->id}_dashboard_summary";

        $data = Cache::remember($cacheKey, now()->addMinutes(10), function () use ($user) {
            // 1. Total balance of all accounts
            $totalBalance = $user->accounts()->sum('balance');

            // 2. Total Income & Expense this month
            $startOfMonth = now()->startOfMonth()->toDateString();
            $endOfMonth = now()->endOfMonth()->toDateString();

            $monthlyIncome = $user->transactions()
                ->where('type', 'income')
                ->whereBetween('date', [$startOfMonth, $endOfMonth])
                ->sum('amount');

            $monthlyExpense = $user->transactions()
                ->where('type', 'expense')
                ->whereBetween('date', [$startOfMonth, $endOfMonth])
                ->sum('amount');

            $monthlySavings = $user->transactions()
                ->where('type', 'saving')
                ->whereBetween('date', [$startOfMonth, $endOfMonth])
                ->sum('amount');

            // 3. Transactions group by type
            $totalIncome = $user->transactions()->where('type', 'income')->sum('amount');
            $totalExpense = $user->transactions()->where('type', 'expense')->sum('amount');
            $totalSavings = $user->transactions()->where('type', 'saving')->sum('amount');

            // 4. Credit stats
            $creditGiven = $user->transactions()->where('type', 'credit_given')->sum('amount');
            $creditTaken = $user->transactions()->where('type', 'credit_taken')->sum('amount');

            // 5. Recent transactions
            $recentTransactions = $user->transactions()
                ->with(['account', 'category'])
                ->orderBy('date', 'desc')
                ->orderBy('created_at', 'desc')
                ->limit(5)
                ->get();

            // 6. Account summary
            $accounts = $user->accounts()->get();

            // 7. Monthly chart data (daily cumulative trend for the current month)
            $startOfMonthDate = now()->startOfMonth();
            $endOfMonthDate = now()->endOfMonth();
            
            $dailyStats = $user->transactions()
                ->select(DB::raw('DATE(date) as date_group'), 'type', DB::raw('SUM(amount) as total'))
                ->whereIn('type', ['income', 'expense'])
                ->whereBetween('date', [$startOfMonthDate->toDateString(), $endOfMonthDate->toDateString()])
                ->groupBy('date_group', 'type')
                ->get();

            $lookup = [];
            foreach ($dailyStats as $stat) {
                $lookup[$stat->date_group][$stat->type] = (float)$stat->total;
            }

            $chartData = [];
            $cumulativeIncome = 0.0;
            $cumulativeExpense = 0.0;

            $daysInMonth = $startOfMonthDate->daysInMonth;
            for ($day = 1; $day <= $daysInMonth; $day++) {
                $currentDate = $startOfMonthDate->copy()->day($day);
                $dateStr = $currentDate->toDateString();
                
                $incomeToday = $lookup[$dateStr]['income'] ?? 0.0;
                $expenseToday = $lookup[$dateStr]['expense'] ?? 0.0;
                
                $cumulativeIncome += $incomeToday;
                $cumulativeExpense += $expenseToday;
                
                $chartData[] = [
                    'date' => $currentDate->format('j M'),
                    'income' => $cumulativeIncome,
                    'expense' => $cumulativeExpense,
                ];
            }

            // 8. Recent bills (transactions with attachments)
            $recentBills = $user->transactions()
                ->whereNotNull('attachment')
                ->where('attachment', '!=', '')
                ->orderBy('date', 'desc')
                ->orderBy('created_at', 'desc')
                ->limit(4)
                ->get()
                ->map(function ($tx) {
                    return [
                        'id' => $tx->id,
                        'name' => $tx->description ?: ($tx->category ? $tx->category->name : 'Bill Attachment'),
                        'date' => $tx->date,
                        'time' => $tx->time,
                        'attachment_url' => $tx->attachment,
                    ];
                });

            return [
                'total_balance' => (float)$totalBalance,
                'monthly_income' => (float)$monthlyIncome,
                'monthly_expense' => (float)$monthlyExpense,
                'monthly_savings' => (float)$monthlySavings,
                'total_income' => (float)$totalIncome,
                'total_expense' => (float)$totalExpense,
                'total_savings' => (float)$totalSavings,
                'credit_given' => (float)$creditGiven,
                'credit_taken' => (float)$creditTaken,
                'recent_transactions' => $recentTransactions,
                'accounts' => $accounts,
                'monthly_chart_data' => $chartData,
                'recent_bills' => $recentBills,
            ];
        });

        return response()->json($data);
    }

    public function reports(Request $request)
    {
        $user = $request->user();
        
        $startDate = $request->input('start_date', now()->startOfYear()->toDateString());
        $endDate = $request->input('end_date', now()->toDateString());

        // 1. Category breakdown
        $categoryBreakdown = $user->transactions()
            ->select('category_id', 'type', DB::raw('SUM(amount) as total'))
            ->whereBetween('date', [$startDate, $endDate])
            ->groupBy('category_id', 'type')
            ->with('category')
            ->get()
            ->map(function ($item) {
                return [
                    'category' => $item->category ? $item->category->name : 'Uncategorized',
                    'type' => $item->type,
                    'total' => (float)$item->total,
                    'color' => $item->category ? $item->category->color : '#94a3b8',
                ];
            });

        // 2. Monthly trend
        $monthlyTrend = $user->transactions()
            ->select(
                DB::raw("DATE_FORMAT(date, '%Y-%m') as month"),
                'type',
                DB::raw('SUM(amount) as total')
            )
            ->whereBetween('date', [$startDate, $endDate])
            ->groupBy('month', 'type')
            ->orderBy('month')
            ->get()
            ->groupBy('month')
            ->map(function ($monthData, $month) {
                $income = 0;
                $expense = 0;
                $saving = 0;
                foreach ($monthData as $data) {
                    if ($data->type === 'income') $income = (float)$data->total;
                    if ($data->type === 'expense') $expense = (float)$data->total;
                    if ($data->type === 'saving') $saving = (float)$data->total;
                }
                return [
                    'month' => $month,
                    'income' => $income,
                    'expense' => $expense,
                    'saving' => $saving,
                    'net_savings' => $income - $expense,
                ];
            })->values();

        return response()->json([
            'category_breakdown' => $categoryBreakdown,
            'monthly_trend' => $monthlyTrend,
        ]);
    }

    public function typeStats(Request $request)
    {
        $user = $request->user();
        $type = $request->query('type', 'income');
        
        $cacheKey = "user_{$user->id}_stats_{$type}";

        $data = Cache::remember($cacheKey, now()->addMinutes(10), function () use ($user, $type) {
            $now = now();
            $startOfThisMonth = $now->copy()->startOfMonth()->toDateString();
            $endOfThisMonth = $now->copy()->endOfMonth()->toDateString();
            $startOfLastMonth = $now->copy()->subMonth()->startOfMonth()->toDateString();
            $endOfLastMonth = $now->copy()->subMonth()->endOfMonth()->toDateString();
            
            $dayOfThisMonth = $now->day;
            $daysInLastMonth = $now->copy()->subMonth()->daysInMonth;

            // 1. Total (This Month)
            $thisMonthTotal = (float) $user->transactions()
                ->where('type', $type)
                ->whereBetween('date', [$startOfThisMonth, $endOfThisMonth])
                ->sum('amount');

            $lastMonthTotal = (float) $user->transactions()
                ->where('type', $type)
                ->whereBetween('date', [$startOfLastMonth, $endOfLastMonth])
                ->sum('amount');

            // 2. Average Daily
            $avgDailyThisMonth = $thisMonthTotal / $dayOfThisMonth;
            $avgDailyLastMonth = $lastMonthTotal / $daysInLastMonth;

            // 3. Total Transactions
            $thisMonthCount = $user->transactions()
                ->where('type', $type)
                ->whereBetween('date', [$startOfThisMonth, $endOfThisMonth])
                ->count();

            $lastMonthCount = $user->transactions()
                ->where('type', $type)
                ->whereBetween('date', [$startOfLastMonth, $endOfLastMonth])
                ->count();

            // 4. Highest Transaction
            $highestTx = $user->transactions()
                ->where('type', $type)
                ->whereBetween('date', [$startOfThisMonth, $endOfThisMonth])
                ->orderBy('amount', 'desc')
                ->first();

            $highestValue = $highestTx ? (float)$highestTx->amount : 0.0;
            
            $highestDate = null;
            if ($highestTx) {
                if ($highestTx->date instanceof \Carbon\Carbon) {
                    $highestDate = $highestTx->date->toDateString();
                } else {
                    $highestDate = (string)$highestTx->date;
                }
            }
            
            $highestDesc = $highestTx ? ($highestTx->description ?: ($highestTx->category ? $highestTx->category->name : 'Transaction')) : null;

            // 5. Total Savings (all time)
            $totalSavingsAllTime = (float) $user->transactions()
                ->where('type', 'saving')
                ->sum('amount');
            
            $totalSavingsLastMonth = (float) $user->transactions()
                ->where('type', 'saving')
                ->where('date', '<=', $endOfLastMonth)
                ->sum('amount');

            return [
                'type' => $type,
                'this_month_total' => $thisMonthTotal,
                'last_month_total' => $lastMonthTotal,
                'avg_daily_this_month' => $avgDailyThisMonth,
                'avg_daily_last_month' => $avgDailyLastMonth,
                'this_month_count' => $thisMonthCount,
                'last_month_count' => $lastMonthCount,
                'highest_value' => $highestValue,
                'highest_date' => $highestDate,
                'highest_desc' => $highestDesc,
                'total_savings_all_time' => $totalSavingsAllTime,
                'total_savings_last_month' => $totalSavingsLastMonth,
            ];
        });

        return response()->json($data);
    }
}
