<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        $userId = $request->user()->id;

        $notifications = DB::table('user_notifications')
            ->where('user_id', $userId)
            ->latest()
            ->limit(50)
            ->get();

        $unreadCount = DB::table('user_notifications')
            ->where('user_id', $userId)
            ->where('is_read', false)
            ->count();

        return response()->json([
            'notifications' => $notifications,
            'unread_count' => $unreadCount,
        ]);
    }

    public function markAsRead(Request $request, $id)
    {
        $updated = DB::table('user_notifications')
            ->where('id', $id)
            ->where('user_id', $request->user()->id)
            ->update([
                'is_read' => true,
                'updated_at' => now(),
            ]);

        if (!$updated) {
            return response()->json([
                'message' => 'Notification not found.'
            ], 404);
        }

        return response()->json([
            'message' => 'Notification marked as read.'
        ]);
    }

    public function markAllAsRead(Request $request)
    {
        DB::table('user_notifications')
            ->where('user_id', $request->user()->id)
            ->where('is_read', false)
            ->update([
                'is_read' => true,
                'updated_at' => now(),
            ]);

        return response()->json([
            'message' => 'All notifications marked as read.'
        ]);
    }
}
