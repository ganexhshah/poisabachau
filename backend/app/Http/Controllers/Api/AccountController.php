<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Account;
use Illuminate\Http\Request;

class AccountController extends Controller
{
    public function index(Request $request)
    {
        $accounts = $request->user()->accounts()
            ->orderBy('name')
            ->get();
            
        return response()->json($accounts);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'type' => ['required', 'string'],
            'name' => ['required', 'string', 'max:255'],
            'balance' => ['required', 'numeric'],
            'account_number' => ['nullable', 'string', 'max:255'],
            'holder_name' => ['nullable', 'string', 'max:255'],
            'color' => ['nullable', 'string', 'max:50'],
            'icon' => ['nullable', 'string', 'max:50'],
            'description' => ['nullable', 'string'],
            'include_in_reports' => ['boolean'],
            'opening_balance_date' => ['required', 'date'],
        ]);

        $account = $request->user()->accounts()->create($validated);

        return response()->json([
            'account' => $account,
            'message' => 'Account created successfully'
        ], 201);
    }

    public function show(Request $request, Account $account)
    {
        if ($account->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        return response()->json($account);
    }

    public function update(Request $request, Account $account)
    {
        if ($account->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'type' => ['required', 'string'],
            'name' => ['required', 'string', 'max:255'],
            'balance' => ['required', 'numeric'],
            'account_number' => ['nullable', 'string', 'max:255'],
            'holder_name' => ['nullable', 'string', 'max:255'],
            'color' => ['nullable', 'string', 'max:50'],
            'icon' => ['nullable', 'string', 'max:50'],
            'description' => ['nullable', 'string'],
            'include_in_reports' => ['boolean'],
            'opening_balance_date' => ['required', 'date'],
        ]);

        $account->update($validated);

        return response()->json([
            'account' => $account,
            'message' => 'Account updated successfully'
        ]);
    }

    public function destroy(Request $request, Account $account)
    {
        if ($account->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $account->delete();

        return response()->json([
            'message' => 'Account deleted successfully'
        ]);
    }

    public function transfer(Request $request)
    {
        $validated = $request->validate([
            'from_account_id' => ['required', 'exists:accounts,id'],
            'to_account_id' => ['required', 'exists:accounts,id', 'different:from_account_id'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'note' => ['nullable', 'string', 'max:1000'],
        ]);

        $user = $request->user();

        $fromAccount = $user->accounts()->findOrFail($validated['from_account_id']);
        $toAccount = $user->accounts()->findOrFail($validated['to_account_id']);

        if ($fromAccount->balance < $validated['amount']) {
            return response()->json([
                'message' => 'Insufficient balance in the source account.'
            ], 422);
        }

        \Illuminate\Support\Facades\DB::transaction(function () use ($user, $fromAccount, $toAccount, $validated) {
            $amount = $validated['amount'];

            $fromAccount->decrement('balance', $amount);
            $toAccount->increment('balance', $amount);

            $user->transactions()->create([
                'account_id' => $fromAccount->id,
                'transfer_to_account_id' => $toAccount->id,
                'type' => 'transfer',
                'amount' => $amount,
                'date' => now()->toDateString(),
                'time' => now()->toTimeString(),
                'description' => $validated['note'] ?? 'Transfer from ' . $fromAccount->name . ' to ' . $toAccount->name,
            ]);
        });

        return response()->json([
            'message' => 'Transfer completed successfully.',
            'from_account' => $fromAccount->fresh(),
            'to_account' => $toAccount->fresh(),
        ]);
    }
}
