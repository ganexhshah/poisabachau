<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        $userId = $request->user()->id;

        // Auto-seed default notifications on first loading if user has none
        $count = Notification::where('user_id', $userId)->count();
        if ($count === 0) {
            Notification::create([
                'user_id' => $userId,
                'type' => 'reminder',
                'title' => 'Electricity Bill Reminder',
                'description' => 'Your monthly electricity bill reminder is scheduled for tomorrow. Estimated amount is ₹1,250.',
                'read' => false,
                'created_at' => now(),
            ]);
            Notification::create([
                'user_id' => $userId,
                'type' => 'goal',
                'title' => 'Goal Savings Milestone',
                'description' => 'Fantastic! You reached 50% of your target amount for your \'New Laptop\' savings goal.',
                'read' => false,
                'created_at' => now()->subHours(2),
            ]);
            Notification::create([
                'user_id' => $userId,
                'type' => 'security',
                'title' => 'Security Update Successful',
                'description' => 'Your account password was updated successfully. If this wasn\'t you, audit your active logins immediately.',
                'read' => true,
                'created_at' => now()->subDay(),
            ]);
            Notification::create([
                'user_id' => $userId,
                'type' => 'reminder',
                'title' => 'Rent Reminder',
                'description' => 'Monthly rent payment of ₹15,000 is due in 3 days. Prepare funds on your Bank Account.',
                'read' => true,
                'created_at' => now()->subDays(2),
            ]);
            Notification::create([
                'user_id' => $userId,
                'type' => 'system',
                'title' => 'Welcome to PaisaTrack!',
                'description' => 'Start managing your accounts, budgets, and track monthly assets today.',
                'read' => true,
                'created_at' => now()->subWeek(),
            ]);
        }

        $notifications = Notification::where('user_id', $userId)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($notifications);
    }

    public function read(Request $request, Notification $notification)
    {
        if ($notification->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $notification->update(['read' => true]);

        return response()->json([
            'notification' => $notification,
            'message' => 'Notification marked as read successfully'
        ]);
    }

    public function readAll(Request $request)
    {
        Notification::where('user_id', $request->user()->id)
            ->where('read', false)
            ->update(['read' => true]);

        return response()->json([
            'message' => 'All notifications marked as read'
        ]);
    }

    public function destroy(Request $request, Notification $notification)
    {
        if ($notification->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $notification->delete();

        return response()->json([
            'message' => 'Notification deleted successfully'
        ]);
    }

    public function clearAll(Request $request)
    {
        Notification::where('user_id', $request->user()->id)->delete();

        return response()->json([
            'message' => 'All notifications cleared successfully'
        ]);
    }
}
