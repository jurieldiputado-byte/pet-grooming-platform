<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\GroomingRecord;
use App\Models\Appointment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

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

    // Create a grooming record with optional before-and-after photos
    public function store(Request $request)
    {
        $validated = $request->validate([
            'appointment_id' => 'required|exists:appointments,id',
            'services_performed' => 'nullable|string',
            'notes' => 'nullable|string',
            'before_photo' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
            'after_photo' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
        ]);

        $appointment = Appointment::with([
            'service',
            'groomerProfile'
        ])->findOrFail($validated['appointment_id']);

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

        $uploadedFiles = [];

        try {
            DB::beginTransaction();

            $beforePhoto = null;
            $afterPhoto = null;

            if ($request->hasFile('before_photo')) {
                $beforePhoto = $request->file('before_photo')
                    ->store('grooming-records/before', 'public');

                $uploadedFiles[] = $beforePhoto;
            }

            if ($request->hasFile('after_photo')) {
                $afterPhoto = $request->file('after_photo')
                    ->store('grooming-records/after', 'public');

                $uploadedFiles[] = $afterPhoto;
            }

            $record = GroomingRecord::create([
                'appointment_id' => $appointment->id,
                'pet_id' => $appointment->pet_id,
                'groomer_profile_id' => $appointment->groomer_profile_id,
                'services_performed' => $validated['services_performed']
                    ?? $appointment->service->name,
                'notes' => $validated['notes'] ?? null,
                'grooming_date' => $appointment->appointment_date,
                'before_photo' => $beforePhoto,
                'after_photo' => $afterPhoto,
            ]);

            DB::commit();

            return response()->json([
                'message' => 'Grooming record created successfully!',
                'grooming_record' => $record->load([
                    'appointment.user',
                    'pet',
                    'groomerProfile.user'
                ])
            ], 201);

        } catch (\Throwable $e) {
            DB::rollBack();

            foreach ($uploadedFiles as $file) {
                Storage::disk('public')->delete($file);
            }

            throw $e;
        }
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

    // Update a grooming record and optionally replace photos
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
            'before_photo' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
            'after_photo' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
            'remove_before_photo' => 'sometimes|boolean',
            'remove_after_photo' => 'sometimes|boolean',
        ]);

        $uploadedFiles = [];
        $oldFiles = [];

        try {
            DB::beginTransaction();

            $updates = [];

            if (array_key_exists('services_performed', $validated)) {
                $updates['services_performed'] = $validated['services_performed'];
            }

            if (array_key_exists('notes', $validated)) {
                $updates['notes'] = $validated['notes'];
            }

            if ($request->hasFile('before_photo')) {
                $newPhoto = $request->file('before_photo')
                    ->store('grooming-records/before', 'public');

                $uploadedFiles[] = $newPhoto;

                if ($record->before_photo) {
                    $oldFiles[] = $record->before_photo;
                }

                $updates['before_photo'] = $newPhoto;

            } elseif ($request->boolean('remove_before_photo')) {
                if ($record->before_photo) {
                    $oldFiles[] = $record->before_photo;
                }

                $updates['before_photo'] = null;
            }

            if ($request->hasFile('after_photo')) {
                $newPhoto = $request->file('after_photo')
                    ->store('grooming-records/after', 'public');

                $uploadedFiles[] = $newPhoto;

                if ($record->after_photo) {
                    $oldFiles[] = $record->after_photo;
                }

                $updates['after_photo'] = $newPhoto;

            } elseif ($request->boolean('remove_after_photo')) {
                if ($record->after_photo) {
                    $oldFiles[] = $record->after_photo;
                }

                $updates['after_photo'] = null;
            }

            $record->update($updates);

            DB::commit();

            foreach ($oldFiles as $file) {
                Storage::disk('public')->delete($file);
            }

            return response()->json([
                'message' => 'Grooming record updated successfully!',
                'grooming_record' => $record->fresh()->load([
                    'appointment.user',
                    'pet',
                    'groomerProfile.user'
                ])
            ]);

        } catch (\Throwable $e) {
            DB::rollBack();

            foreach ($uploadedFiles as $file) {
                Storage::disk('public')->delete($file);
            }

            throw $e;
        }
    }
}
