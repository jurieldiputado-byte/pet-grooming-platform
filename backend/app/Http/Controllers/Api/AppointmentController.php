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
use Illuminate\Support\Facades\Log;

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
            $profile = GroomerProfile::where('user_id', $user->id)->first();

            if (!$profile) {
                return response()->json([
                    'message' => 'Groomer profile not found.'
                ], 404);
            }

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

    // Create an appointment with least-assigned groomer selection
    public function store(Request $request)
    {
        $user = $request->user();

        Log::info('BOOKING USER DEBUG', [
            'id' => $user?->id,
            'name' => $user?->name,
            'email' => $user?->email,
            'role' => $user?->role,
        ]);

        if (!$user || $user->role !== 'customer') {
            return response()->json([
                'message' => 'Only customers can book appointments.'
            ], 403);
        }

        $validated = $request->validate([
            'pet_id' => 'required|exists:pets,id',
            'service_id' => 'required|exists:services,id',
            'appointment_date' => 'required|date|after_or_equal:today',
            'start_time' => 'required|date_format:H:i',
            'notes' => 'nullable|string|max:1000',
        ]);

        // Verify pet ownership
        $pet = $user->pets()->find($validated['pet_id']);

        if (!$pet) {
            return response()->json([
                'message' => "You cannot book an appointment for another customer's pet."
            ], 403);
        }

        // Verify selected service
        $service = Service::where('is_active', true)
            ->find($validated['service_id']);

        if (!$service) {
            return response()->json([
                'message' => 'Selected service is unavailable.'
            ], 404);
        }

        $duration = (int) $service->duration_minutes;

        if ($duration <= 0) {
            return response()->json([
                'message' => 'The selected service has an invalid duration.'
            ], 422);
        }

        $start = Carbon::createFromFormat(
            'Y-m-d H:i',
            $validated['appointment_date'] . ' ' . $validated['start_time']
        );

        $end = $start->copy()->addMinutes($duration);

        $startTime = $start->format('H:i:s');
        $endTime = $end->format('H:i:s');

        // Prevent appointments from overlapping the 12 PM–1 PM lunch break
        if ($startTime < '13:00:00' && $endTime > '12:00:00') {
            return response()->json([
                'message' => 'Groomers have a lunch break from 12:00 PM to 1:00 PM. Please choose another time.'
            ], 422);
        }

        // Prevent past appointments
        if ($start->lte(now())) {
            return response()->json([
                'message' => 'Please select a future appointment time.'
            ], 422);
        }

        $dayOfWeek = Carbon::parse(
            $validated['appointment_date']
        )->dayOfWeekIso;

        $result = DB::transaction(function () use ($user, $validated, $service, $startTime, $endTime, $dayOfWeek) {
            $groomers = GroomerProfile::query()
                ->where('is_available', true)
                ->select('groomer_profiles.*')
                ->selectSub(function ($query) {
                    $query->from('appointments')
                        ->selectRaw('COUNT(*)')
                        ->whereColumn(
                            'appointments.groomer_profile_id',
                            'groomer_profiles.id'
                        )
                        ->where('appointments.status', '!=', 'cancelled');
                }, 'assigned_appointments_count')
                ->orderBy('assigned_appointments_count', 'asc')
                ->orderBy('groomer_profiles.id', 'asc')
                ->lockForUpdate()
                ->get();

            foreach ($groomers as $groomer) {

                // Check whether this groomer works on the selected day
                $availability = Availability::where(
                    'groomer_profile_id',
                    $groomer->id
                )
                    ->where('day_of_week', $dayOfWeek)
                    ->where('is_available', true)
                    ->where('start_time', '<=', $startTime)
                    ->where('end_time', '>=', $endTime)
                    ->first();

                if (!$availability) {
                    continue;
                }

                // Check whether this groomer already has an overlapping appointment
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
                    continue;
                }

                // Assign this groomer and create the appointment
                $appointment = Appointment::create([
                    'user_id' => $user->id,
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

                return [
                    'appointment' => $appointment,
                    'groomer' => $groomer,
                ];
            }

            return null;
        });

        if (!$result) {
            return response()->json([
                'message' => 'No groomer is available for this time slot. Please choose another time.'
            ], 409);
        }

        $appointment = $result['appointment'];
        $groomer = $result['groomer'];

        // Notify the assigned groomer
        $this->createNotification(
            $groomer->user_id,
            $appointment->id,
            'New Appointment Request',
            $user->name . ' booked an appointment for ' . $pet->name . '.',
            'appointment_booked'
        );

        // Notify all admin accounts
        $this->notifyAllAdmins(
            $appointment->id,
            'New Appointment Booking',
            $user->name . ' booked an appointment for ' . $pet->name . '.',
            'appointment_booked'
        );

        return response()->json([
            'message' => 'Appointment booked successfully! A groomer has been assigned.',
            'appointment' => $appointment->load([
                'pet',
                'service',
                'groomerProfile.user'
            ])
        ], 201);
    }

    // Get available time slots across all available groomers
    public function availableSlots(Request $request)
    {
        $validated = $request->validate([
            'service_id' => 'required|exists:services,id',
            'appointment_date' => 'required|date|after_or_equal:today',
        ]);

        $service = Service::where('is_active', true)
            ->find($validated['service_id']);

        if (!$service) {
            return response()->json([
                'message' => 'Selected service is unavailable.',
                'slots' => [],
            ], 404);
        }

        $duration = (int) $service->duration_minutes;

        if ($duration <= 0) {
            return response()->json([
                'message' => 'The selected service has an invalid duration.',
                'slots' => [],
            ], 422);
        }

        $dayOfWeek = Carbon::parse(
            $validated['appointment_date']
        )->dayOfWeekIso;

        $groomers = GroomerProfile::where('is_available', true)->get();

        $schedules = Availability::whereIn(
            'groomer_profile_id',
            $groomers->pluck('id')
        )
            ->where('day_of_week', $dayOfWeek)
            ->where('is_available', true)
            ->orderBy('start_time')
            ->get();

        if ($schedules->isEmpty()) {
            return response()->json([
                'message' => 'No groomers have a working schedule on this day.',
                'slots' => [],
                'working_hours' => null,
            ]);
        }

        // Use the earliest opening and latest closing among scheduled groomers
        $earliestStart = $schedules->min('start_time');
        $latestEnd = $schedules->max('end_time');

        $workStart = Carbon::parse(
            $validated['appointment_date'] . ' ' . $earliestStart
        );

        $workEnd = Carbon::parse(
            $validated['appointment_date'] . ' ' . $latestEnd
        );

        $latestStart = $workEnd->copy()->subMinutes($duration);

        $lunchStart = Carbon::parse(
            $validated['appointment_date'] . ' 12:00:00'
        );

        $lunchEnd = Carbon::parse(
            $validated['appointment_date'] . ' 13:00:00'
        );

        $slots = [];

        for (
            $slotStart = $workStart->copy();
            $slotStart->lte($latestStart);
            $slotStart->addMinutes(30)
        ) {
            $slotEnd = $slotStart->copy()->addMinutes($duration);

            $startTime = $slotStart->format('H:i:s');
            $endTime = $slotEnd->format('H:i:s');

            $isLunchBreak = $slotStart->lt($lunchEnd) &&
                $slotEnd->gt($lunchStart);

            $isPast = $slotStart->lte(now());

            $hasScheduledGroomer = false;
            $hasAvailableGroomer = false;

            foreach ($groomers as $groomer) {

                $hasSchedule = $schedules->contains(
                    function ($schedule) use ($groomer, $startTime, $endTime) {
                        return $schedule->groomer_profile_id == $groomer->id
                            && $schedule->start_time <= $startTime
                            && $schedule->end_time >= $endTime;
                    }
                );

                if (!$hasSchedule) {
                    continue;
                }

                $hasScheduledGroomer = true;

                $isBooked = Appointment::where(
                    'groomer_profile_id',
                    $groomer->id
                )
                    ->where('appointment_date', $validated['appointment_date'])
                    ->where('status', '!=', 'cancelled')
                    ->where('start_time', '<', $endTime)
                    ->where('end_time', '>', $startTime)
                    ->exists();

                if (!$isBooked) {
                    $hasAvailableGroomer = true;
                    break;
                }
            }

            if ($isLunchBreak) {
                $status = 'lunch';
            } elseif ($isPast) {
                $status = 'past';
            } elseif ($hasAvailableGroomer) {
                $status = 'available';
            } elseif ($hasScheduledGroomer) {
                $status = 'booked';
            } else {
                $status = 'unavailable';
            }

            $slots[] = [
                'start_time' => $slotStart->format('H:i'),
                'end_time' => $slotEnd->format('H:i'),
                'available' => $status === 'available',
                'status' => $status,
            ];
        }

        return response()->json([
            'working_hours' => [
                'start' => Carbon::parse($earliestStart)->format('H:i'),
                'end' => Carbon::parse($latestEnd)->format('H:i'),
            ],
            'slots' => $slots,
        ]);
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
            $profile = GroomerProfile::where('user_id', $user->id)->first();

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

        } elseif ($user->role === 'admin') {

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

        } elseif ($user->role === 'groomer') {

            $profile = GroomerProfile::where('user_id', $user->id)->first();

            if (
                !$profile ||
                $appointment->groomer_profile_id !== $profile->id
            ) {
                return response()->json([
                    'message' => 'Unauthorized.'
                ], 403);
            }

            // Build the scheduled appointment start and end using app timezone
            $appointmentStart = Carbon::parse(
                $appointment->appointment_date
            )->setTimeFromTimeString($appointment->start_time);

            $appointmentEnd = Carbon::parse(
                $appointment->appointment_date
            )->setTimeFromTimeString($appointment->end_time);

            // A groomer cannot start grooming before the scheduled start time
            if (
                $newStatus === 'in_progress' &&
                now()->lt($appointmentStart)
            ) {
                return response()->json([
                    'message' => 'You cannot start grooming before the scheduled appointment date and time.'
                ], 422);
            }

            // A groomer cannot complete grooming before the scheduled end time
            if (
                $newStatus === 'completed' &&
                now()->lt($appointmentEnd)
            ) {
                return response()->json([
                    'message' => 'You cannot complete this appointment before its scheduled end time.'
                ], 422);
            }

            $allowed =
                ($currentStatus === 'pending' &&
                    in_array($newStatus, ['confirmed', 'cancelled'])) ||
                ($currentStatus === 'confirmed' &&
                    in_array($newStatus, ['in_progress', 'cancelled'])) ||
                ($currentStatus === 'in_progress' &&
                    in_array($newStatus, ['completed', 'cancelled']));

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

        // Notifications
        if ($user->role === 'customer') {

            $groomerProfile = GroomerProfile::find(
                $appointment->groomer_profile_id
            );

            if ($groomerProfile) {
                $this->createNotification(
                    $groomerProfile->user_id,
                    $appointment->id,
                    'Appointment Cancelled',
                    $user->name . ' cancelled an appointment.',
                    'appointment_cancelled'
                );
            }

            $this->notifyAllAdmins(
                $appointment->id,
                'Appointment Cancelled',
                $user->name . ' cancelled an appointment.',
                'appointment_cancelled'
            );

        } else {

            $messages = [
                'confirmed' => 'Your appointment has been confirmed.',
                'cancelled' => 'Your appointment has been cancelled.',
                'in_progress' => 'Your pet grooming session has started.',
                'completed' => 'Your pet grooming session has been completed.',
            ];

            $titles = [
                'confirmed' => 'Appointment Confirmed',
                'cancelled' => 'Appointment Cancelled',
                'in_progress' => 'Grooming Started',
                'completed' => 'Grooming Completed',
            ];

            $this->createNotification(
                $appointment->user_id,
                $appointment->id,
                $titles[$newStatus],
                $messages[$newStatus],
                'appointment_' . $newStatus
            );
        }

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

    // Insert a notification into the database
    private function createNotification(
        $userId,
        $appointmentId,
        $title,
        $message,
        $type = 'appointment'
    ) {
        DB::table('user_notifications')->insert([
            'user_id' => $userId,
            'appointment_id' => $appointmentId,
            'title' => $title,
            'message' => $message,
            'type' => $type,
            'is_read' => false,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    // Notify every admin account
    private function notifyAllAdmins(
        $appointmentId,
        $title,
        $message,
        $type = 'appointment'
    ) {
        $adminIds = DB::table('users')
            ->where('role', 'admin')
            ->pluck('id');

        foreach ($adminIds as $adminId) {
            $this->createNotification(
                $adminId,
                $appointmentId,
                $title,
                $message,
                $type
            );
        }
    }
}
