<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class CustomerProfileController extends Controller
{
    /**
     * Display the logged-in customer's or administrator's profile.
     */
    public function show(Request $request)
    {
        $user = $request->user();

        if (!in_array($user->role, ['customer', 'admin'])) {
            return response()->json([
                'message' => 'You are not authorized to access this profile.',
            ], 403);
        }

        return response()->json([
            'user' => $user,
        ]);
    }

    /**
     * Update the logged-in customer's or administrator's profile.
     */
    public function update(Request $request)
    {
        $user = $request->user();

        if (!in_array($user->role, ['customer', 'admin'])) {
            return response()->json([
                'message' => 'You are not authorized to update this profile.',
            ], 403);
        }

        // Support both the current frontend field names and
        // the alternative new_password field names.
        if ($request->has('password') && !$request->has('new_password')) {
            $request->merge([
                'new_password' => $request->input('password'),
            ]);
        }

        if (
            $request->has('password_confirmation') &&
            !$request->has('new_password_confirmation')
        ) {
            $request->merge([
                'new_password_confirmation' => $request->input('password_confirmation'),
            ]);
        }

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
            ],

            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],

            'phone' => [
                'nullable',
                'string',
                'max:30',
            ],

            'profile_picture' => [
                'nullable',
                'file',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:2048',
            ],

            'current_password' => [
                'nullable',
                'required_with:new_password',
                'current_password',
            ],

            'new_password' => [
                'nullable',
                'required_with:current_password',
                'string',
                'min:8',
                'confirmed',
            ],
        ]);

        $oldPicture = $user->profile_picture;
        $newPicture = null;

        try {
            // Upload the new profile picture if provided.
            if ($request->hasFile('profile_picture')) {
                $file = $request->file('profile_picture');

                if (!$file->isValid()) {
                    throw ValidationException::withMessages([
                        'profile_picture' => [
                            'The uploaded profile picture is invalid. Please choose another image.',
                        ],
                    ]);
                }

                $newPicture = $file->store(
                    'profile-pictures',
                    'public'
                );

                if (!$newPicture) {
                    throw new \RuntimeException(
                        'Unable to save the profile picture.'
                    );
                }
            }

            // Update personal information.
            $user->name = $validated['name'];
            $user->email = $validated['email'];
            $user->phone = $validated['phone'] ?? null;

            // Update profile picture only when a new one was uploaded.
            if ($newPicture) {
                $user->profile_picture = $newPicture;
            }

            // Change password only when a new password is supplied.
            if (!empty($validated['new_password'])) {
                $user->password = Hash::make(
                    $validated['new_password']
                );
            }

            $user->save();

        } catch (\Throwable $exception) {
            // Remove the newly uploaded file if saving fails.
            if ($newPicture) {
                Storage::disk('public')->delete($newPicture);
            }

            throw $exception;
        }

        // Delete the old picture only after the new profile is saved.
        if ($newPicture && $oldPicture) {
            Storage::disk('public')->delete($oldPicture);
        }

        return response()->json([
            'message' => 'Your profile has been updated successfully.',
            'user' => $user->fresh(),
        ]);
    }
}
