<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Feedback;
use App\Models\Appointment;
use Illuminate\Http\Request;

class FeedbackController extends Controller
{
    // View feedback
    public function index(Request $request)
    {
        if ($request->user()->role === 'admin') {
            $feedback = Feedback::with(['user', 'appointment'])->latest()->get();
        } else {
            $feedback = Feedback::with('appointment')
                ->where('user_id', $request->user()->id)
                ->latest()
                ->get();
        }

        return response()->json([
            'feedback' => $feedback
        ]);
    }

    // Submit feedback
    public function store(Request $request)
    {
        $validated = $request->validate([
            'appointment_id' => 'required|exists:appointments,id',
            'rating' => 'required|integer|between:1,5',
            'comment' => 'nullable|string',
        ]);

        $appointment = Appointment::findOrFail($validated['appointment_id']);

        if ($appointment->user_id !== $request->user()->id) {
            return response()->json([
                'message' => 'You can only review your own appointments.'
            ], 403);
        }

        if ($appointment->status !== 'completed') {
            return response()->json([
                'message' => 'You can only submit feedback for completed appointments.'
            ], 422);
        }

        if (Feedback::where('appointment_id', $appointment->id)->exists()) {
            return response()->json([
                'message' => 'Feedback has already been submitted for this appointment.'
            ], 409);
        }

        $feedback = Feedback::create([
            'user_id' => $request->user()->id,
            'appointment_id' => $appointment->id,
            'rating' => $validated['rating'],
            'comment' => $validated['comment'] ?? null,
        ]);

        return response()->json([
            'message' => 'Feedback submitted successfully!',
            'feedback' => $feedback
        ], 201);
    }

    // View one feedback
    public function show(Request $request, $id)
    {
        $feedback = Feedback::with(['user', 'appointment'])->findOrFail($id);

        if (
            $request->user()->role !== 'admin' &&
            $feedback->user_id !== $request->user()->id
        ) {
            return response()->json([
                'message' => 'Unauthorized.'
            ], 403);
        }

        return response()->json([
            'feedback' => $feedback
        ]);
    }
}