<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\GroomerProfile;
use App\Models\User;
use Illuminate\Http\Request;

class GroomerController extends Controller
{
    // Display all available groomers
    public function index()
    {
        return response()->json([
            'groomers' => GroomerProfile::with('user')
                ->where('is_available', true)
                ->get()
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

        $groomer = GroomerProfile::create($validated);

        return response()->json([
            'message' => 'Groomer profile created successfully!',
            'groomer' => $groomer
        ], 201);
    }

    // Display one groomer
    public function show($id)
    {
        $groomer = GroomerProfile::with('user')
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
            'groomer' => $groomer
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

        $groomer->update(['is_available' => false]);

        return response()->json([
            'message' => 'Groomer deactivated successfully!'
        ]);
    }
}