<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AppNotification;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        $rows = AppNotification::where('user_id', $request->user()->id)->latest('id')->limit(30)->get()
            ->map(fn ($n) => [
                'id' => $n->id, 'title' => $n->title, 'body' => $n->body, 'link' => $n->link,
                'read' => (bool) $n->read_at, 'created_at' => $n->created_at?->toIso8601String(),
            ]);

        return response()->json(['notifications' => $rows]);
    }

    public function readAll(Request $request)
    {
        AppNotification::where('user_id', $request->user()->id)->whereNull('read_at')->update(['read_at' => now()]);

        return response()->json(['message' => 'All caught up.']);
    }
}
