<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\GroomingRecord;
use App\Models\Appointment;
use Illuminate\Http\Request;

class GroomingRecordController extends Controller
{
    // View grooming records

    public function index(Request $request)
    {
        $user = $request->user();

        $query = GroomingRecord::with([
            'appointment.user',
            'pet',
            'groomerProfile.user'
        ]);

        if ($user->role === 'customer') {
            $query->whereHas('appointment', function ($q) use ($user) {
                $q->where('user_id', $user->id);
            });
        } elseif ($user->role === 'groomer') {
            $query->whereHas('groomerProfile', function ($q) use ($user) {
                $q->where('user_id', $user->id);
            });
        }

        return response()->json([
            'grooming_records' => $query->latest()->get()
        ]);
    }

    // Create a grooming record
    public function store(Request $request)
    {
        $validated = $request->validate([
            'appointment_id' => 'required|exists:appointments,id',
            'services_performed' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        $appointment = Appointment::with('service')->findOrFail(
            $validated['appointment_id']
        );

        $user = $request->user();

        if ($user->role !== 'admin') {
            if (
                $user->role !== 'groomer' ||
                $appointment->groomerProfile?->user_id !== $user->id
            ) {
                return response()->json([
                    'message' => 'Unauthorized.'
                ], 403);
            }
        }

        if ($appointment->status !== 'completed') {
            return response()->json([
                'message' => 'Grooming records can only be created for completed appointments.'
            ], 422);
        }

        if (GroomingRecord::where('appointment_id', $appointment->id)->exists()) {
            return response()->json([
                'message' => 'A grooming record already exists for this appointment.'
            ], 409);
        }

        $record = GroomingRecord::create([
            'appointment_id' => $appointment->id,
            'pet_id' => $appointment->pet_id,
            'groomer_profile_id' => $appointment->groomer_profile_id,
            'services_performed' => $validated['services_performed']
                ?? $appointment->service->name,
            'notes' => $validated['notes'] ?? null,
            'grooming_date' => $appointment->appointment_date,
        ]);

        return response()->json([
            'message' => 'Grooming record created successfully!',
            'grooming_record' => $record
        ], 201);
    }

    // View one grooming record
    public function show(Request $request, $id)
    {
        $record = GroomingRecord::with([
            'appointment',
            'pet',
            'groomerProfile.user'
        ])->findOrFail($id);

        $user = $request->user();

        if ($user->role === 'customer') {
            if ($record->appointment->user_id !== $user->id) {
                return response()->json([
                    'message' => 'Unauthorized.'
                ], 403);
            }
        } elseif ($user->role === 'groomer') {
            if ($record->groomerProfile->user_id !== $user->id) {
                return response()->json([
                    'message' => 'Unauthorized.'
                ], 403);
            }
        }

        return response()->json([
            'grooming_record' => $record
        ]);
    }

    // Update a grooming record
    public function update(Request $request, $id)
    {
        $record = GroomingRecord::findOrFail($id);
        $user = $request->user();

        if ($user->role !== 'admin') {
            if (
                $user->role !== 'groomer' ||
                $record->groomerProfile()->where('user_id', $user->id)->doesntExist()
            ) {
                return response()->json([
                    'message' => 'Unauthorized.'
                ], 403);
            }
        }

        $validated = $request->validate([
            'services_performed' => 'sometimes|nullable|string',
            'notes' => 'sometimes|nullable|string',
        ]);

        $record->update($validated);

        return response()->json([
            'message' => 'Grooming record updated successfully!',
            'grooming_record' => $record
        ]);
    }
}