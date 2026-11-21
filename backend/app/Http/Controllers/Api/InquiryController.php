<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Inquiry;
use Illuminate\Http\Request;

class InquiryController extends Controller
{
    // View inquiries
    public function index(Request $request)
    {
        $user = $request->user();

        if ($user->role === 'admin') {
            $inquiries = Inquiry::with('user')->latest()->get();
        } else {
            $inquiries = Inquiry::where('user_id', $user->id)
                ->latest()
                ->get();
        }

        return response()->json([
            'inquiries' => $inquiries
        ]);
    }

    // Submit an inquiry
    public function store(Request $request)
    {
        $validated = $request->validate([
            'subject' => 'required|string|max:255',
            'message' => 'required|string',
        ]);

        $inquiry = $request->user()->inquiries()->create($validated);

        return response()->json([
            'message' => 'Inquiry submitted successfully!',
            'inquiry' => $inquiry
        ], 201);
    }

    // View one inquiry
    public function show(Request $request, $id)
    {
        $user = $request->user();

        $inquiry = Inquiry::with('user')->findOrFail($id);

        if ($user->role !== 'admin' && $inquiry->user_id !== $user->id) {
            return response()->json([
                'message' => 'Unauthorized.'
            ], 403);
        }

        return response()->json([
            'inquiry' => $inquiry
        ]);
    }

    // Admin responds to an inquiry
    public function reply(Request $request, $id)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json([
                'message' => 'Unauthorized. Admin access required.'
            ], 403);
        }

        $validated = $request->validate([
            'admin_reply' => 'required|string',
            'status' => 'sometimes|in:answered,closed',
        ]);

        $inquiry = Inquiry::findOrFail($id);

        $inquiry->update([
            'admin_reply' => $validated['admin_reply'],
            'status' => $validated['status'] ?? 'answered',
        ]);

        return response()->json([
            'message' => 'Inquiry response submitted successfully!',
            'inquiry' => $inquiry
        ]);
    }
}