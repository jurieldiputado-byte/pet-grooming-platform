<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\GroomerProfile;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class GroomerController extends Controller
{
    // Public: Display approved and available groomers
    public function index()
    {
        return response()->json([
            'groomers' => GroomerProfile::with('user')
                ->where('application_status', 'approved')
                ->where('is_available', true)
                ->get()
        ]);
    }

    // Admin: Display all groomer applications
    public function applications(Request $request)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json([
                'message' => 'Unauthorized. Admin access required.'
            ], 403);
        }

        return response()->json([
            'groomers' => GroomerProfile::with('user')
                ->orderByRaw("CASE WHEN application_status = 'pending' THEN 0 ELSE 1 END")
                ->latest()
                ->get()
        ]);
    }

    // Create default working hours for a groomer.
    // Monday to Saturday: 9 AM to 5 PM.
    // Sunday: Day off.
    private function createDefaultAvailability($groomer)
    {
        foreach (range(1, 6) as $day) {
            $exists = DB::table('availabilities')
                ->where('groomer_profile_id', $groomer->id)
                ->where('day_of_week', $day)
                ->exists();

            // Only create missing days.
            // Do not overwrite schedules already managed by the admin.
            if (!$exists) {
                DB::table('availabilities')->insert([
                    'groomer_id' => $groomer->id,
                    'groomer_profile_id' => $groomer->id,
                    'day_of_week' => $day,
                    'start_time' => '09:00:00',
                    'end_time' => '17:00:00',
                    'is_available' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }
    }

    // Admin: Approve a groomer application
    public function approve(Request $request, $id)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json([
                'message' => 'Unauthorized. Admin access required.'
            ], 403);
        }

        $groomer = GroomerProfile::findOrFail($id);

        if ($groomer->application_status !== 'pending') {
            return response()->json([
                'message' => 'This application has already been reviewed.'
            ], 422);
        }

        DB::transaction(function () use ($groomer) {
            $groomer->update([
                'application_status' => 'approved',
                'is_available' => true,
            ]);

            $this->createDefaultAvailability($groomer);
        });

        return response()->json([
            'message' => 'Groomer application approved successfully!',
            'groomer' => $groomer->fresh()->load('user')
        ]);
    }

    // Admin: Reject a groomer application
    public function reject(Request $request, $id)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json([
                'message' => 'Unauthorized. Admin access required.'
            ], 403);
        }

        $groomer = GroomerProfile::findOrFail($id);

        if ($groomer->application_status !== 'pending') {
            return response()->json([
                'message' => 'This application has already been reviewed.'
            ], 422);
        }

        $groomer->update([
            'application_status' => 'rejected',
            'is_available' => false,
        ]);

        return response()->json([
            'message' => 'Groomer application rejected.',
            'groomer' => $groomer->fresh()->load('user')
        ]);
    }

    // Display the logged-in groomer's own profile
    public function myProfile(Request $request)
    {
        if ($request->user()->role !== 'groomer') {
            return response()->json([
                'message' => 'Groomer access required.'
            ], 403);
        }

        $groomer = GroomerProfile::with('user')
            ->where('user_id', $request->user()->id)
            ->first();

        if (!$groomer) {
            return response()->json([
                'message' => 'Your groomer profile was not found.'
            ], 404);
        }

        return response()->json([
            'groomer' => $groomer
        ]);
    }

    // Update the logged-in groomer's own profile and profile photo
    public function updateMyProfile(Request $request)
    {
        $user = $request->user();

        if ($user->role !== 'groomer') {
            return response()->json([
                'message' => 'Groomer access required.'
            ], 403);
        }

        $groomer = GroomerProfile::where('user_id', $user->id)
            ->first();

        if (!$groomer) {
            return response()->json([
                'message' => 'Your groomer profile was not found.'
            ], 404);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email,' . $user->id,
            'phone' => 'nullable|string|max:30',
            'specialization' => 'nullable|string|max:255',
            'bio' => 'nullable|string',
            'profile_picture' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        $oldPicture = $user->profile_picture;
        $newPicture = null;

        if ($request->hasFile('profile_picture')) {
            $newPicture = $request->file('profile_picture')
                ->store('profile-pictures', 'public');
        }

        try {
            DB::transaction(function () use ($user, $groomer, $validated, $newPicture) {
                $user->name = $validated['name'];
                $user->email = $validated['email'];

                if ($newPicture) {
                    $user->profile_picture = $newPicture;
                }

                $user->save();

                $groomer->phone = $validated['phone'] ?? null;
                $groomer->specialization = $validated['specialization'] ?? null;
                $groomer->bio = $validated['bio'] ?? null;
                $groomer->save();
            });
        } catch (\Throwable $exception) {
            if ($newPicture) {
                Storage::disk('public')->delete($newPicture);
            }

            throw $exception;
        }

        // Delete the previous photo only after the new one is saved.
        if ($newPicture && $oldPicture) {
            Storage::disk('public')->delete($oldPicture);
        }

        return response()->json([
            'message' => 'Your profile has been updated successfully!',
            'groomer' => $groomer->fresh()->load('user')
        ]);
    }

    // Add a groomer profile (admin only)
    public function store(Request $request)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json([
                'message' => 'Unauthorized. Admin access required.'
            ], 403);
        }

        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'phone' => 'nullable|string|max:30',
            'specialization' => 'nullable|string|max:255',
            'bio' => 'nullable|string',
        ]);

        $user = User::findOrFail($validated['user_id']);

        if ($user->role !== 'groomer') {
            return response()->json([
                'message' => 'The selected user must have the groomer role.'
            ], 422);
        }

        if (GroomerProfile::where('user_id', $user->id)->exists()) {
            return response()->json([
                'message' => 'This user already has a groomer profile.'
            ], 422);
        }

        $groomer = DB::transaction(function () use ($validated) {
            $groomer = GroomerProfile::create(array_merge($validated, [
                'application_status' => 'approved',
                'is_available' => true,
            ]));

            // Automatically create the default weekly schedule.
            $this->createDefaultAvailability($groomer);

            return $groomer;
        });

        return response()->json([
            'message' => 'Groomer profile created successfully! Default availability has been created.',
            'groomer' => $groomer->fresh()->load('user')
        ], 201);
    }

    // Display one approved and available groomer
    public function show($id)
    {
        $groomer = GroomerProfile::with('user')
            ->where('application_status', 'approved')
            ->where('is_available', true)
            ->findOrFail($id);

        return response()->json([
            'groomer' => $groomer
        ]);
    }

    // Update a groomer profile (admin only)
    public function update(Request $request, $id)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json([
                'message' => 'Unauthorized. Admin access required.'
            ], 403);
        }

        $groomer = GroomerProfile::findOrFail($id);

        $validated = $request->validate([
            'phone' => 'sometimes|nullable|string|max:30',
            'specialization' => 'sometimes|nullable|string|max:255',
            'bio' => 'sometimes|nullable|string',
            'is_available' => 'sometimes|boolean',
        ]);

        $groomer->update($validated);

        return response()->json([
            'message' => 'Groomer profile updated successfully!',
            'groomer' => $groomer->fresh()->load('user')
        ]);
    }

    // Deactivate a groomer profile (admin only)
    public function destroy(Request $request, $id)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json([
                'message' => 'Unauthorized. Admin access required.'
            ], 403);
        }

        $groomer = GroomerProfile::findOrFail($id);

        $groomer->update([
            'is_available' => false
        ]);

        return response()->json([
            'message' => 'Groomer deactivated successfully!'
        ]);
    }
}
