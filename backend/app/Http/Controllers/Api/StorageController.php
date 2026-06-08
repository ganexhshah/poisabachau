<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CalendarEvent;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class StorageController extends Controller
{
    public function upload(Request $request)
    {
        $request->validate([
            'file' => ['required', 'file', 'max:10240'], // 10MB max
            'folder' => ['nullable', 'string', 'max:100'],
        ]);

        $folder = $request->input('folder', 'uploads');
        $path = $request->file('file')->store($folder, 'r2');
        $url = Storage::disk('r2')->url($path);

        return response()->json([
            'path' => $path,
            'url' => $url,
            'message' => 'File uploaded successfully'
        ], 201);
    }

    public function delete(Request $request)
    {
        $request->validate([
            'path' => ['required', 'string'],
        ]);

        $path = $request->path;

        if (Storage::disk('r2')->exists($path)) {
            Storage::disk('r2')->delete($path);
            return response()->json([
                'message' => 'File deleted successfully'
            ]);
        }

        return response()->json([
            'message' => 'File not found'
        ], 404);
    }

    public function attachments(Request $request)
    {
        $events = $request->user()->calendarEvents()
            ->whereNotNull('attachment')
            ->where('attachment', '!=', '')
            ->get();

        $transactions = $request->user()->transactions()
            ->whereNotNull('attachment')
            ->where('attachment', '!=', '')
            ->get();

        $attachments = [];

        foreach ($events as $event) {
            // Extract the path from R2 URL if possible to make deletion easy
            $path = '';
            $url = $event->attachment;
            $parts = explode('/events/', $url);
            if (count($parts) > 1) {
                $path = 'events/' . $parts[1];
            } else {
                $parts = explode('/uploads/', $url);
                if (count($parts) > 1) {
                    $path = 'uploads/' . $parts[1];
                }
            }

            $attachments[] = [
                'id' => 'event-' . $event->id,
                'raw_id' => $event->id,
                'type' => 'event',
                'fileName' => basename($url),
                'category' => $event->type === 'Bill' ? 'Bills' : ($event->type === 'Personal' ? 'Other' : 'Documents'),
                'uploadedOn' => $event->created_at ? $event->created_at->format('M d, Y h:i A') : now()->format('M d, Y h:i A'),
                'size' => '245 KB', // Mock size
                'linkedTo' => $event->name,
                'url' => $url,
                'path' => $path,
            ];
        }

        foreach ($transactions as $tx) {
            $path = '';
            $url = $tx->attachment;
            $parts = explode('/attachments/', $url);
            if (count($parts) > 1) {
                $path = 'attachments/' . $parts[1];
            } else {
                $parts = explode('/uploads/', $url);
                if (count($parts) > 1) {
                    $path = 'uploads/' . $parts[1];
                }
            }

            $attachments[] = [
                'id' => 'tx-' . $tx->id,
                'raw_id' => $tx->id,
                'type' => 'transaction',
                'fileName' => basename($url),
                'category' => $tx->type === 'expense' ? 'Receipts' : 'Documents',
                'uploadedOn' => $tx->created_at ? $tx->created_at->format('M d, Y h:i A') : now()->format('M d, Y h:i A'),
                'size' => '320 KB', // Mock size
                'linkedTo' => $tx->description ?: 'Transaction',
                'url' => $url,
                'path' => $path,
            ];
        }

        // Sort by upload date descending
        usort($attachments, function ($a, $b) {
            return strtotime($b['uploadedOn']) - strtotime($a['uploadedOn']);
        });

        return response()->json($attachments);
    }

    public function detach(Request $request)
    {
        $request->validate([
            'type' => ['required', 'string', 'in:event,transaction'],
            'id' => ['required', 'integer'],
        ]);

        $type = $request->type;
        $id = $request->id;

        if ($type === 'event') {
            $event = $request->user()->calendarEvents()->findOrFail($id);
            if ($event->attachment) {
                $path = $this->getPathFromUrl($event->attachment);
                if ($path && Storage::disk('r2')->exists($path)) {
                    Storage::disk('r2')->delete($path);
                }
                $event->update(['attachment' => null]);
            }
        } else {
            $tx = $request->user()->transactions()->findOrFail($id);
            if ($tx->attachment) {
                $path = $this->getPathFromUrl($tx->attachment);
                if ($path && Storage::disk('r2')->exists($path)) {
                    Storage::disk('r2')->delete($path);
                }
                $tx->update(['attachment' => null]);
            }
        }

        return response()->json(['message' => 'Attachment detached successfully']);
    }

    private function getPathFromUrl($url)
    {
        $parts = explode('/events/', $url);
        if (count($parts) > 1) return 'events/' . $parts[1];
        
        $parts = explode('/attachments/', $url);
        if (count($parts) > 1) return 'attachments/' . $parts[1];

        $parts = explode('/uploads/', $url);
        if (count($parts) > 1) return 'uploads/' . $parts[1];

        return null;
    }
}
