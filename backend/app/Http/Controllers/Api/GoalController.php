<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Goal;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class GoalController extends Controller
{
    public function index(Request $request)
    {
        $goals = $request->user()->goals()
            ->with('account')
            ->orderBy('target_date', 'asc')
            ->get();

        return response()->json($goals);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string'],
            'target_amount' => ['required', 'numeric', 'min:0'],
            'initial_deposit' => ['nullable', 'numeric', 'min:0'],
            'current_amount' => ['nullable', 'numeric', 'min:0'],
            'target_date' => ['required', 'date'],
            'account_id' => ['nullable', 'exists:accounts,id'],
            'monthly_saving_target' => ['nullable', 'numeric', 'min:0'],
            'priority' => ['required', 'string', 'in:high,medium,low'],
            'icon' => ['nullable', 'string', 'max:50'],
            'description' => ['nullable', 'string'],
            'image' => ['nullable', 'file', 'max:10240'],
        ]);

        if (isset($validated['account_id'])) {
            $account = $request->user()->accounts()->findOrFail($validated['account_id']);
        }

        // Set default current_amount if initial_deposit is provided
        if (!isset($validated['current_amount']) && isset($validated['initial_deposit'])) {
            $validated['current_amount'] = $validated['initial_deposit'];
        }

        // Handle image upload to R2
        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('goals', 'r2');
            $validated['image_path'] = Storage::disk('r2')->url($path);
        }

        $goal = $request->user()->goals()->create($validated);

        return response()->json([
            'goal' => $goal,
            'message' => 'Goal created successfully'
        ], 201);
    }

    public function update(Request $request, Goal $goal)
    {
        if ($goal->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string'],
            'target_amount' => ['required', 'numeric', 'min:0'],
            'initial_deposit' => ['nullable', 'numeric', 'min:0'],
            'current_amount' => ['nullable', 'numeric', 'min:0'],
            'target_date' => ['required', 'date'],
            'account_id' => ['nullable', 'exists:accounts,id'],
            'monthly_saving_target' => ['nullable', 'numeric', 'min:0'],
            'priority' => ['required', 'string', 'in:high,medium,low'],
            'icon' => ['nullable', 'string', 'max:50'],
            'description' => ['nullable', 'string'],
            'image_url' => ['nullable', 'string'],
            'image' => ['nullable', 'file', 'max:10240'],
        ]);

        if (isset($validated['account_id'])) {
            $account = $request->user()->accounts()->findOrFail($validated['account_id']);
        }

        // Handle image upload
        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('goals', 'r2');
            $validated['image_path'] = Storage::disk('r2')->url($path);
        } else if (isset($validated['image_url'])) {
            $validated['image_path'] = $validated['image_url'];
        }

        $goal->update($validated);

        return response()->json([
            'goal' => $goal,
            'message' => 'Goal updated successfully'
        ]);
    }

    public function destroy(Request $request, Goal $goal)
    {
        if ($goal->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $goal->delete();

        return response()->json([
            'message' => 'Goal deleted successfully'
        ]);
    }

    public function deposit(Request $request, Goal $goal)
    {
        if ($goal->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'amount' => ['required', 'numeric', 'min:0.01'],
        ]);

        $amount = $validated['amount'];

        \Illuminate\Support\Facades\DB::transaction(function () use ($request, $goal, $amount) {
            $goal->increment('current_amount', $amount);

            if ($goal->account_id) {
                $account = $request->user()->accounts()->findOrFail($goal->account_id);
                $account->decrement('balance', $amount);

                $request->user()->transactions()->create([
                    'account_id' => $account->id,
                    'type' => 'saving',
                    'amount' => $amount,
                    'date' => now()->toDateString(),
                    'time' => now()->toTimeString(),
                    'description' => 'Deposit to saving goal: ' . $goal->name,
                ]);
            }
        });

        return response()->json([
            'message' => 'Deposit successful',
            'goal' => $goal->fresh(['account']),
        ]);
    }
}
