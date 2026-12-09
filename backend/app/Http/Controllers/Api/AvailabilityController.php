<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Availability;
use App\Models\GroomerProfile;
use Illuminate\Http\Request;

class AvailabilityController extends Controller
{
    // Display all available schedules
    public function index()
    {
        return response()->json([
            'availabilities' => Availability::with('groomer.user')
                ->where('is_available', true)
                ->get()
        ]);
    }

    // Add a groomer's schedule (admin only)
    public function store(Request $request)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json([
                'message' => 'Unauthorized. Admin access required.'
            ], 403);
        }

        $validated = $request->validate([
            'groomer_profile_id' => 'required|exists:groomer_profiles,id',
            'day_of_week' => 'required|integer|between:0,6',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
        ]);

        $availability = Availability::create($validated);

        return response()->json([
            'message' => 'Groomer availability added successfully!',
            'availability' => $availability
        ], 201);
    }

    // Display one availability
    public function show($id)
    {
        $availability = Availability::with('groomer.user')
            ->findOrFail($id);

        return response()->json([
            'availability' => $availability
        ]);
    }

    // Update a schedule (admin only)
    public function update(Request $request, $id)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json([
                'message' => 'Unauthorized. Admin access required.'
            ], 403);
        }

        $availability = Availability::findOrFail($id);

        $validated = $request->validate([
            'day_of_week' => 'sometimes|required|integer|between:0,6',
            'start_time' => 'sometimes|required|date_format:H:i',
            'end_time' => 'sometimes|required|date_format:H:i|after:start_time',
            'is_available' => 'sometimes|boolean',
        ]);

        $availability->update($validated);

        return response()->json([
            'message' => 'Availability updated successfully!',
            'availability' => $availability
        ]);
    }

    // Deactivate a schedule (admin only)
    public function destroy(Request $request, $id)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json([
                'message' => 'Unauthorized. Admin access required.'
            ], 403);
        }

        $availability = Availability::findOrFail($id);

        $availability->update(['is_available' => false]);

        return response()->json([
            'message' => 'Availability deactivated successfully!'
        ]);
    }
}