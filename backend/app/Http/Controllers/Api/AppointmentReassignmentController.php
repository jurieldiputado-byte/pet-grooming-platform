<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AppointmentReassignmentController extends Controller
{
    /**
     * Return groomers who can take this appointment.
     */
    public function eligibleGroomers($id)
    {
        $appointment = DB::table('appointments')->where('id', $id)->first();

        if (!$appointment) {
            return response()->json([
                'message' => 'Appointment not found.'
            ], 404);
        }

        if (!in_array($appointment->status, ['pending', 'confirmed'])) {
            return response()->json([
                'message' => 'Only pending or confirmed appointments can be reassigned.'
            ], 422);
        }

        $appointmentDate = Carbon::parse($appointment->appointment_date)->format('Y-m-d');
        $dayOfWeek = Carbon::parse($appointmentDate)->dayOfWeekIso;

        if (Carbon::parse($appointmentDate . ' ' . $appointment->start_time)->lte(now())) {
            return response()->json([
                'message' => 'This appointment has already started or its scheduled time has passed.'
            ], 422);
        }

        $profiles = DB::table('groomer_profiles')
            ->join('users', 'users.id', '=', 'groomer_profiles.user_id')
            ->where('groomer_profiles.is_available', true)
            ->where('groomer_profiles.application_status', 'approved')
            ->where('groomer_profiles.id', '!=', $appointment->groomer_profile_id)
            ->select(
                'groomer_profiles.id',
                'groomer_profiles.specialization',
                'users.name'
            )
            ->orderBy('users.name')
            ->get();

        $eligible = [];

        foreach ($profiles as $profile) {
            $hasSchedule = DB::table('availabilities')
                ->where('groomer_profile_id', $profile->id)
                ->where('day_of_week', $dayOfWeek)
                ->where('is_available', true)
                ->where('start_time', '<=', $appointment->start_time)
                ->where('end_time', '>=', $appointment->end_time)
                ->exists();

            if (!$hasSchedule) {
                continue;
            }

            $hasConflict = DB::table('appointments')
                ->where('groomer_profile_id', $profile->id)
                ->whereDate('appointment_date', $appointmentDate)
                ->where('status', '!=', 'cancelled')
                ->where('start_time', '<', $appointment->end_time)
                ->where('end_time', '>', $appointment->start_time)
                ->exists();

            if ($hasConflict) {
                continue;
            }

            $eligible[] = [
                'id' => $profile->id,
                'name' => $profile->name,
                'specialization' => $profile->specialization,
            ];
        }

        return response()->json([
            'groomers' => $eligible
        ]);
    }

    /**
     * Reassign a pending or confirmed appointment to another eligible groomer.
     */
    public function reassign(Request $request, $id)
    {
        $validated = $request->validate([
            'groomer_profile_id' => 'required|integer|exists:groomer_profiles,id',
        ]);

        $adminId = $request->user()->id;

        try {
            $result = DB::transaction(function () use ($id, $validated, $adminId) {
                $appointment = DB::table('appointments')
                    ->where('id', $id)
                    ->lockForUpdate()
                    ->first();

                if (!$appointment) {
                    return [
                        'error' => 'Appointment not found.',
                        'status' => 404,
                    ];
                }

                if (!in_array($appointment->status, ['pending', 'confirmed'])) {
                    return [
                        'error' => 'Only pending or confirmed appointments can be reassigned.',
                        'status' => 422,
                    ];
                }

                $newGroomer = DB::table('groomer_profiles')
                    ->join('users', 'users.id', '=', 'groomer_profiles.user_id')
                    ->where('groomer_profiles.id', $validated['groomer_profile_id'])
                    ->select(
                        'groomer_profiles.*',
                        'users.name',
                        'users.id as assigned_user_id'
                    )
                    ->lockForUpdate()
                    ->first();

                if (!$newGroomer) {
                    return [
                        'error' => 'The selected groomer does not exist.',
                        'status' => 404,
                    ];
                }

                if ((int) $newGroomer->id === (int) $appointment->groomer_profile_id) {
                    return [
                        'error' => 'This groomer is already assigned to the appointment.',
                        'status' => 422,
                    ];
                }

                if (
                    !$newGroomer->is_available ||
                    $newGroomer->application_status !== 'approved'
                ) {
                    return [
                        'error' => 'The selected groomer is not approved or is currently unavailable.',
                        'status' => 422,
                    ];
                }

                $appointmentDate = Carbon::parse($appointment->appointment_date)->format('Y-m-d');
                $dayOfWeek = Carbon::parse($appointmentDate)->dayOfWeekIso;

                if (Carbon::parse($appointmentDate . ' ' . $appointment->start_time)->lte(now())) {
                    return [
                        'error' => 'This appointment has already started or its scheduled time has passed.',
                        'status' => 422,
                    ];
                }

                $hasSchedule = DB::table('availabilities')
                    ->where('groomer_profile_id', $newGroomer->id)
                    ->where('day_of_week', $dayOfWeek)
                    ->where('is_available', true)
                    ->where('start_time', '<=', $appointment->start_time)
                    ->where('end_time', '>=', $appointment->end_time)
                    ->exists();

                if (!$hasSchedule) {
                    return [
                        'error' => 'The selected groomer is not scheduled during the appointment time.',
                        'status' => 422,
                    ];
                }

                $hasConflict = DB::table('appointments')
                    ->where('groomer_profile_id', $newGroomer->id)
                    ->whereDate('appointment_date', $appointmentDate)
                    ->where('id', '!=', $appointment->id)
                    ->where('status', '!=', 'cancelled')
                    ->where('start_time', '<', $appointment->end_time)
                    ->where('end_time', '>', $appointment->start_time)
                    ->exists();

                if ($hasConflict) {
                    return [
                        'error' => 'The selected groomer already has another appointment during this time.',
                        'status' => 422,
                    ];
                }

                $oldGroomer = DB::table('groomer_profiles')
                    ->join('users', 'users.id', '=', 'groomer_profiles.user_id')
                    ->where('groomer_profiles.id', $appointment->groomer_profile_id)
                    ->select('groomer_profiles.id', 'users.id as user_id', 'users.name')
                    ->first();

                // Change only the assigned groomer.
                DB::table('appointments')
                    ->where('id', $appointment->id)
                    ->update([
                        'groomer_profile_id' => $newGroomer->id,
                        'updated_at' => now(),
                    ]);

                $customer = DB::table('users')
                    ->where('id', $appointment->user_id)
                    ->first();

                $pet = DB::table('pets')
                    ->where('id', $appointment->pet_id)
                    ->first();

                $service = DB::table('services')
                    ->where('id', $appointment->service_id)
                    ->first();

                $dateText = Carbon::parse($appointmentDate)->format('F j, Y');

                // Notify the customer.
                $this->createNotification(
                    $appointment->user_id,
                    $appointment->id,
                    'Groomer Reassigned',
                    'Your appointment #' . $appointment->id . ' on ' . $dateText .
                    ' has been reassigned to ' . $newGroomer->name . '.',
                    'appointment_reassigned'
                );

                // Notify the previous groomer.
                if ($oldGroomer) {
                    $this->createNotification(
                        $oldGroomer->user_id,
                        $appointment->id,
                        'Appointment Reassigned',
                        'Appointment #' . $appointment->id .
                        ' has been reassigned to another groomer by the administrator.',
                        'appointment_reassigned'
                    );
                }

                // Notify the replacement groomer.
                $this->createNotification(
                    $newGroomer->assigned_user_id,
                    $appointment->id,
                    'New Appointment Assigned',
                    'You have been assigned appointment #' . $appointment->id .
                    ' for ' . ($customer->name ?? 'a customer') .
                    ' and pet ' . ($pet->name ?? 'a pet') .
                    ' (' . ($service->name ?? 'grooming service') . ') on ' . $dateText . '.',
                    'appointment_reassigned'
                );

                return [
                    'success' => true,
                    'message' => 'Appointment successfully reassigned to ' . $newGroomer->name . '.',
                ];
            });

            if (isset($result['error'])) {
                return response()->json([
                    'message' => $result['error']
                ], $result['status']);
            }

            return response()->json([
                'message' => $result['message']
            ]);
        } catch (\Throwable $e) {
            report($e);

            return response()->json([
                'message' => 'Unable to reassign this appointment. Please try again.'
            ], 500);
        }
    }

    private function createNotification($userId, $appointmentId, $title, $message, $type)
    {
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
}