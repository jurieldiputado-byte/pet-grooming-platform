<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Availability;
use App\Models\GroomerProfile;
use App\Models\GroomingRecord;
use App\Models\Service;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AppointmentController extends Controller
{
    // Display appointments
    public function index(Request $request)
    {
        $user = $request->user();

        $query = Appointment::with([
            'user',
            'pet',
            'service',
            'groomerProfile.user'
        ]);

        if ($user->role === 'customer') {
            $query->where('user_id', $user->id);

        } elseif ($user->role === 'groomer') {

            $profile = GroomerProfile::where('user_id', $user->id)
                ->firstOrFail();

            $query->where('groomer_profile_id', $profile->id);

        } elseif ($user->role !== 'admin') {

            return response()->json([
                'message' => 'Unauthorized.'
            ], 403);
        }

        return response()->json([
            'appointments' => $query->latest()->get()
        ]);
    }

    // Create an appointment
    public function store(Request $request)
    {
        if ($request->user()->role !== 'customer') {
            return response()->json([
                'message' => 'Only customers can book appointments.'
            ], 403);
        }

        $validated = $request->validate([
            'pet_id' => 'required|exists:pets,id',
            'service_id' => 'required|exists:services,id',
            'groomer_profile_id' => 'required|exists:groomer_profiles,id',
            'appointment_date' => 'required|date|after_or_equal:today',
            'start_time' => 'required|date_format:H:i',
            'notes' => 'nullable|string|max:1000',
        ]);

        // Check pet ownership
        $pet = $request->user()->pets()
            ->find($validated['pet_id']);

        if (!$pet) {
            return response()->json([
                'message' => 'You cannot book an appointment for another customer\'s pet.'
            ], 403);
        }

        // Check service
        $service = Service::where('is_active', true)
            ->find($validated['service_id']);

        if (!$service) {
            return response()->json([
                'message' => 'Selected service is unavailable.'
            ], 404);
        }

        // Check groomer
        $groomer = GroomerProfile::where('is_available', true)
            ->find($validated['groomer_profile_id']);

        if (!$groomer) {
            return response()->json([
                'message' => 'Selected groomer is unavailable.'
            ], 404);
        }

        // Calculate appointment end time
        $start = Carbon::createFromFormat(
            'H:i',
            $validated['start_time']
        );

        $end = $start->copy()->addMinutes(
            $service->duration_minutes
        );

        $startTime = $start->format('H:i:s');
        $endTime = $end->format('H:i:s');

        // Check that the appointment is not in the past
        $appointmentDateTime = Carbon::parse(
            $validated['appointment_date'] . ' ' . $startTime
        );

        if ($appointmentDateTime->isPast()) {
            return response()->json([
                'message' => 'Please select a future appointment time.'
            ], 422);
        }

        // Get weekday (0 = Sunday, 6 = Saturday)
        $dayOfWeek = Carbon::parse(
            $validated['appointment_date']
        )->dayOfWeek;

        // Check groomer's working schedule
        $availability = Availability::where('groomer_id', $groomer->id)
            ->where('day_of_week', $dayOfWeek)
            ->where('is_available', true)
            ->where('start_time', '<=', $startTime)
            ->where('end_time', '>=', $endTime)
            ->first();

        if (!$availability) {
            return response()->json([
                'message' => 'The groomer is not available during this time.'
            ], 422);
        }

        // Prevent double booking
        $appointment = DB::transaction(function () use ($request, $validated, $groomer, $service, $startTime, $endTime) {
            GroomerProfile::whereKey($groomer->id)
                ->lockForUpdate()
                ->firstOrFail();

            $conflict = Appointment::where(
                'groomer_profile_id',
                $groomer->id
            )
                ->where('appointment_date', $validated['appointment_date'])
                ->where('status', '!=', 'cancelled')
                ->where('start_time', '<', $endTime)
                ->where('end_time', '>', $startTime)
                ->exists();

            if ($conflict) {
                return null;
            }

            return Appointment::create([
                'user_id' => $request->user()->id,
                'pet_id' => $validated['pet_id'],
                'service_id' => $service->id,
                'groomer_profile_id' => $groomer->id,
                'appointment_date' => $validated['appointment_date'],
                'start_time' => $startTime,
                'end_time' => $endTime,
                'status' => 'pending',
                'total_price' => $service->price,
                'notes' => $validated['notes'] ?? null,
            ]);
        });

        if (!$appointment) {
            return response()->json([
                'message' => 'This time slot is already booked. Please choose another time.'
            ], 409);
        }

        return response()->json([
            'message' => 'Appointment booked successfully!',
            'appointment' => $appointment->load([
                'pet',
                'service',
                'groomerProfile.user'
            ])
        ], 201);
    }

    // Display a specific appointment
    public function show(Request $request, $id)
    {
        $appointment = Appointment::with([
            'pet',
            'service',
            'groomerProfile.user'
        ])->findOrFail($id);

        $user = $request->user();

        if (
            $user->role === 'customer' &&
            $appointment->user_id !== $user->id
        ) {
            return response()->json([
                'message' => 'Unauthorized.'
            ], 403);
        }

        if ($user->role === 'groomer') {
            $profile = GroomerProfile::where('user_id', $user->id)
                ->first();

            if (
                !$profile ||
                $appointment->groomer_profile_id !== $profile->id
            ) {
                return response()->json([
                    'message' => 'Unauthorized.'
                ], 403);
            }
        }

        if (!in_array($user->role, ['customer', 'groomer', 'admin'])) {
            return response()->json([
                'message' => 'Unauthorized.'
            ], 403);
        }

        return response()->json([
            'appointment' => $appointment
        ]);
    }

    // Update appointment status
    public function updateStatus(Request $request, $id)
    {
        $validated = $request->validate([
            'status' => 'required|in:confirmed,in_progress,completed,cancelled',
        ]);

        $appointment = Appointment::findOrFail($id);
        $user = $request->user();
        $newStatus = $validated['status'];
        $currentStatus = $appointment->status;

        // Customer can cancel their own pending appointment
        if ($user->role === 'customer') {

            if ($appointment->user_id !== $user->id) {
                return response()->json([
                    'message' => 'Unauthorized.'
                ], 403);
            }

            if (
                $currentStatus !== 'pending' ||
                $newStatus !== 'cancelled'
            ) {
                return response()->json([
                    'message' => 'Customers can only cancel their own pending appointments.'
                ], 403);
            }
        }

        // Admin can confirm or cancel appointments
        elseif ($user->role === 'admin') {

            $allowed =
                ($currentStatus === 'pending' &&
                    in_array($newStatus, ['confirmed', 'cancelled'])) ||
                ($currentStatus === 'confirmed' &&
                    $newStatus === 'cancelled');

            if (!$allowed) {
                return response()->json([
                    'message' => 'Invalid appointment status change.'
                ], 422);
            }
        }

        // Assigned groomer can start and complete appointments
        elseif ($user->role === 'groomer') {

            $profile = GroomerProfile::where('user_id', $user->id)
                ->first();

            if (
                !$profile ||
                $appointment->groomer_profile_id !== $profile->id
            ) {
                return response()->json([
                    'message' => 'Unauthorized.'
                ], 403);
            }

            // Prevent completing appointments before their scheduled end time
            if ($newStatus === 'completed') {
                $appointmentEnd = Carbon::parse($appointment->appointment_date)
                    ->setTimeFromTimeString($appointment->end_time);

                if (now()->lt($appointmentEnd)) {
                    return response()->json([
                        'message' => 'You cannot complete this appointment before its scheduled end time.'
                    ], 422);
                }
            }

            $allowed =
                ($currentStatus === 'confirmed' &&
                    $newStatus === 'in_progress') ||
                ($currentStatus === 'in_progress' &&
                    $newStatus === 'completed');

            if (!$allowed) {
                return response()->json([
                    'message' => 'Invalid appointment status change.'
                ], 422);
            }

        } else {

            return response()->json([
                'message' => 'Unauthorized.'
            ], 403);
        }

        $appointment->update([
            'status' => $newStatus
        ]);

        // Automatically create a grooming record when completed
        if ($newStatus === 'completed') {
            $appointment->load('service');

            GroomingRecord::firstOrCreate(
                ['appointment_id' => $appointment->id],
                [
                    'pet_id' => $appointment->pet_id,
                    'groomer_profile_id' => $appointment->groomer_profile_id,
                    'services_performed' => $appointment->service->name,
                    'notes' => null,
                    'grooming_date' => $appointment->appointment_date,
                ]
            );
        }

        return response()->json([
            'message' => 'Appointment status updated successfully!',
            'appointment' => $appointment->load([
                'pet',
                'service',
                'groomerProfile.user'
            ])
        ]);
    }
}