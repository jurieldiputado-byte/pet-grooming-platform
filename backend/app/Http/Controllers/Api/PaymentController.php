<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PaymentController extends Controller
{
    /**
     * Display appointments and their payment information.
     * Admin only.
     */
    public function index()
    {
        abort_unless(auth()->user()?->role === 'admin', 403, 'Only administrators can access payments.');

        $appointments = Appointment::with([
            'user:id,name,email',
            'pet:id,name',
            'service:id,name,price',
            'groomerProfile.user:id,name',
            'payment',
        ])
            ->latest()
            ->get();

        return response()->json([
            'message' => 'Payment records retrieved successfully.',
            'payments' => $appointments,
        ]);
    }

    /**
     * Record a full payment for a completed appointment.
     * Admin only.
     */
    public function store(Request $request, $appointmentId)
    {
        abort_unless(auth()->user()?->role === 'admin', 403, 'Only administrators can record payments.');

        $validated = $request->validate([
            'payment_method' => 'required|in:cash,gcash,bank_transfer,other',
            'reference_number' => 'nullable|string|max:255',
            'notes' => 'nullable|string|max:1000',
        ]);

        $payment = DB::transaction(function () use ($appointmentId, $validated) {
            $appointment = Appointment::whereKey($appointmentId)
                ->lockForUpdate()
                ->firstOrFail();

            if ($appointment->status !== 'completed') {
                throw ValidationException::withMessages([
                    'appointment' => 'Only completed appointments can be marked as paid.',
                ]);
            }

            $existingPayment = Payment::where('appointment_id', $appointment->id)
                ->lockForUpdate()
                ->first();

            if ($existingPayment && $existingPayment->status === 'paid') {
                throw ValidationException::withMessages([
                    'payment' => 'This appointment has already been paid.',
                ]);
            }

            $payment = Payment::updateOrCreate(
                ['appointment_id' => $appointment->id],
                [
                    'amount' => $appointment->total_price,
                    'status' => 'paid',
                    'payment_method' => $validated['payment_method'],
                    'reference_number' => $validated['reference_number'] ?? null,
                    'paid_at' => now(),
                    'notes' => $validated['notes'] ?? null,
                ]
            );

            return $payment;
        });

        return response()->json([
            'message' => 'Payment recorded successfully.',
            'payment' => $payment->load('appointment'),
        ], 201);
    }
}
