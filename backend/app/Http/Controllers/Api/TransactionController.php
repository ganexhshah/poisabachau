<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class TransactionController extends Controller
{
    public function index(Request $request)
    {
        $query = $request->user()->transactions()
            ->with(['account', 'category', 'transferToAccount']);

        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        if ($request->has('account_id')) {
            $query->where('account_id', $request->account_id);
        }

        if ($request->has('start_date') && $request->has('end_date')) {
            $query->whereBetween('date', [$request->start_date, $request->end_date]);
        }

        $transactions = $query->orderBy('date', 'desc')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($transactions);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'account_id' => ['required', 'exists:accounts,id'],
            'category_id' => ['nullable', 'exists:categories,id'],
            'type' => ['required', 'string', 'in:income,expense,saving,credit_given,credit_taken,transfer'],
            'amount' => ['required', 'numeric', 'min:0'],
            'date' => ['required', 'date'],
            'time' => ['nullable', 'string'],
            'description' => ['nullable', 'string'],
            'attachment' => ['nullable', 'file', 'max:10240'], // 10MB max
            'transfer_to_account_id' => ['nullable', 'exists:accounts,id', 'different:account_id'],
        ]);

        // Validate account ownership
        $account = Account::findOrFail($validated['account_id']);
        if ($account->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized account'], 403);
        }

        if (isset($validated['transfer_to_account_id'])) {
            $transferAccount = Account::findOrFail($validated['transfer_to_account_id']);
            if ($transferAccount->user_id !== $request->user()->id) {
                return response()->json(['message' => 'Unauthorized transfer account'], 403);
            }
        }

        // Handle attachment upload to R2
        if ($request->hasFile('attachment')) {
            $path = $request->file('attachment')->store('attachments', 'r2');
            $validated['attachment'] = Storage::disk('r2')->url($path);
        }

        $transaction = DB::transaction(function () use ($request, $validated, $account) {
            // Create transaction
            $transaction = $request->user()->transactions()->create($validated);

            // Update balance
            $this->applyBalanceChange($transaction, $account);

            return $transaction;
        });

        return response()->json([
            'transaction' => $transaction,
            'message' => 'Transaction created successfully'
        ], 201);
    }

    public function update(Request $request, Transaction $transaction)
    {
        if ($transaction->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'account_id' => ['required', 'exists:accounts,id'],
            'category_id' => ['nullable', 'exists:categories,id'],
            'type' => ['required', 'string', 'in:income,expense,saving,credit_given,credit_taken,transfer'],
            'amount' => ['required', 'numeric', 'min:0'],
            'date' => ['required', 'date'],
            'time' => ['nullable', 'string'],
            'description' => ['nullable', 'string'],
            'attachment_url' => ['nullable', 'string'], // In case they keep existing attachment URL
            'attachment' => ['nullable', 'file', 'max:10240'],
            'transfer_to_account_id' => ['nullable', 'exists:accounts,id', 'different:account_id'],
        ]);

        // Validate account ownership
        $account = Account::findOrFail($validated['account_id']);
        if ($account->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized account'], 403);
        }

        if (isset($validated['transfer_to_account_id'])) {
            $transferAccount = Account::findOrFail($validated['transfer_to_account_id']);
            if ($transferAccount->user_id !== $request->user()->id) {
                return response()->json(['message' => 'Unauthorized transfer account'], 403);
            }
        }

        // Handle attachment upload
        if ($request->hasFile('attachment')) {
            $path = $request->file('attachment')->store('attachments', 'r2');
            $validated['attachment'] = Storage::disk('r2')->url($path);
        } else if (isset($validated['attachment_url'])) {
            $validated['attachment'] = $validated['attachment_url'];
        }

        $transaction = DB::transaction(function () use ($transaction, $validated) {
            // Revert old transaction balance changes
            $this->revertBalanceChange($transaction);

            // Update transaction data
            $transaction->update($validated);

            // Fetch fresh account models to apply changes correctly
            $account = Account::findOrFail($transaction->account_id);
            $this->applyBalanceChange($transaction, $account);

            return $transaction;
        });

        return response()->json([
            'transaction' => $transaction,
            'message' => 'Transaction updated successfully'
        ]);
    }

    public function destroy(Request $request, Transaction $transaction)
    {
        if ($transaction->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        DB::transaction(function () use ($transaction) {
            // Revert balance changes
            $this->revertBalanceChange($transaction);

            // Delete
            $transaction->delete();
        });

        return response()->json([
            'message' => 'Transaction deleted successfully'
        ]);
    }

    private function applyBalanceChange(Transaction $transaction, Account $account)
    {
        $amount = $transaction->amount;

        switch ($transaction->type) {
            case 'income':
            case 'credit_taken':
                $account->increment('balance', $amount);
                break;
            case 'expense':
            case 'saving':
            case 'credit_given':
                $account->decrement('balance', $amount);
                break;
            case 'transfer':
                $account->decrement('balance', $amount);
                if ($transaction->transfer_to_account_id) {
                    $transferAccount = Account::findOrFail($transaction->transfer_to_account_id);
                    $transferAccount->increment('balance', $amount);
                }
                break;
        }
    }

    private function revertBalanceChange(Transaction $transaction)
    {
        $account = Account::findOrFail($transaction->account_id);
        $amount = $transaction->amount;

        switch ($transaction->type) {
            case 'income':
            case 'credit_taken':
                $account->decrement('balance', $amount);
                break;
            case 'expense':
            case 'saving':
            case 'credit_given':
                $account->increment('balance', $amount);
                break;
            case 'transfer':
                $account->increment('balance', $amount);
                if ($transaction->transfer_to_account_id) {
                    $transferAccount = Account::findOrFail($transaction->transfer_to_account_id);
                    $transferAccount->decrement('balance', $amount);
                }
                break;
        }
    }
}
