<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CalendarEvent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class CalendarEventController extends Controller
{
    public function index(Request $request)
    {
        $query = $request->user()->calendarEvents()
            ->with(['category', 'account']);

        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        if ($request->has('start_date') && $request->has('end_date')) {
            $query->whereBetween('date', [$request->start_date, $request->end_date]);
        }

        $events = $query->orderBy('date', 'asc')
            ->orderBy('time', 'asc')
            ->get();

        return response()->json($events);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'provider' => ['nullable', 'string', 'max:255'],
            'type' => ['required', 'string'], // Bill, Income, Expense, Savings, etc.
            'is_paid' => ['nullable', 'boolean'],
            'date' => ['required', 'date'],
            'time' => ['nullable', 'string'],
            'amount' => ['nullable', 'numeric', 'min:0'],
            'category_id' => ['nullable', 'exists:categories,id'],
            'account_id' => ['nullable', 'exists:accounts,id'],
            'reminder' => ['nullable', 'string'],
            'repeat_event' => ['nullable', 'string'],
            'priority' => ['required', 'string', 'in:low,medium,high'],
            'description' => ['nullable', 'string'],
            'attachment' => ['nullable', 'file', 'max:10240'],
        ]);

        if (isset($validated['account_id'])) {
            $account = $request->user()->accounts()->findOrFail($validated['account_id']);
        }

        // Handle attachment file upload to R2
        if ($request->hasFile('attachment')) {
            $path = $request->file('attachment')->store('events', 'r2');
            $validated['attachment'] = Storage::disk('r2')->url($path);
        }

        $event = $request->user()->calendarEvents()->create($validated);

        return response()->json([
            'event' => $event,
            'message' => 'Event created successfully'
        ], 201);
    }

    public function update(Request $request, CalendarEvent $calendarEvent)
    {
        if ($calendarEvent->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'provider' => ['nullable', 'string', 'max:255'],
            'type' => ['required', 'string'],
            'is_paid' => ['nullable', 'boolean'],
            'date' => ['required', 'date'],
            'time' => ['nullable', 'string'],
            'amount' => ['nullable', 'numeric', 'min:0'],
            'category_id' => ['nullable', 'exists:categories,id'],
            'account_id' => ['nullable', 'exists:accounts,id'],
            'reminder' => ['nullable', 'string'],
            'repeat_event' => ['nullable', 'string'],
            'priority' => ['required', 'string', 'in:low,medium,high'],
            'description' => ['nullable', 'string'],
            'attachment_url' => ['nullable', 'string'],
            'attachment' => ['nullable', 'file', 'max:10240'],
        ]);

        if (isset($validated['account_id'])) {
            $account = $request->user()->accounts()->findOrFail($validated['account_id']);
        }

        // Handle attachment upload
        if ($request->hasFile('attachment')) {
            $path = $request->file('attachment')->store('events', 'r2');
            $validated['attachment'] = Storage::disk('r2')->url($path);
        } else if (isset($validated['attachment_url'])) {
            $validated['attachment'] = $validated['attachment_url'];
        }

        $calendarEvent->update($validated);

        return response()->json([
            'event' => $calendarEvent,
            'message' => 'Event updated successfully'
        ]);
    }

    public function destroy(Request $request, CalendarEvent $calendarEvent)
    {
        if ($calendarEvent->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $calendarEvent->delete();

        return response()->json([
            'message' => 'Event deleted successfully'
        ]);
    }
}
