<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Pet;

class PetController extends Controller
{
    // Display pets
    public function index(Request $request)
    {
        $user = $request->user();

        if ($user->role === 'admin') {
            $pets = Pet::with('user:id,name,email')
                ->latest()
                ->get();
        } else {
            $pets = $user->pets;
        }

        return response()->json([
            'pets' => $pets
        ]);
    }

    // Add a new pet
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'species' => 'required|string|max:100',
            'breed' => 'nullable|string|max:100',
            'gender' => 'nullable|string|max:50',
            'birth_date' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        $pet = $request->user()->pets()->create($validated);

        return response()->json([
            'message' => 'Pet added successfully!',
            'pet' => $pet
        ], 201);
    }

    // Display one pet
    public function show(Request $request, $id)
    {
        $user = $request->user();

        if ($user->role === 'admin') {
            $pet = Pet::with('user:id,name,email')->findOrFail($id);
        } else {
            $pet = $user->pets()->findOrFail($id);
        }

        return response()->json([
            'pet' => $pet
        ]);
    }

    // Update pet information
    public function update(Request $request, $id)
    {
        $user = $request->user();

        if ($user->role === 'admin') {
            $pet = Pet::findOrFail($id);
        } else {
            $pet = $user->pets()->findOrFail($id);
        }

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'species' => 'sometimes|required|string|max:100',
            'breed' => 'nullable|string|max:100',
            'gender' => 'nullable|string|max:50',
            'birth_date' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        $pet->update($validated);

        return response()->json([
            'message' => 'Pet updated successfully!',
            'pet' => $pet
        ]);
    }

    // Delete a pet
    public function destroy(Request $request, $id)
    {
        $user = $request->user();

        if ($user->role === 'admin') {
            $pet = Pet::findOrFail($id);
        } else {
            $pet = $user->pets()->findOrFail($id);
        }

        $pet->delete();

        return response()->json([
            'message' => 'Pet deleted successfully!'
        ]);
    }
}