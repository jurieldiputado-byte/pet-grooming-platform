<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\GroomerProfile;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => [
                'required',
                'email:rfc',
                'regex:/^[A-Z0-9._%+-]+@(gmail\.com|yahoo\.com|hotmail\.com|outlook\.com)$/i',
                'unique:users,email',
            ],
            'password' => 'required|string|min:8|confirmed',
            'role' => 'required|in:customer,groomer',
        ]);

        $user = DB::transaction(function () use ($validated) {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'role' => $validated['role'],
            ]);

            if ($user->role === 'groomer') {
                GroomerProfile::create([
                    'user_id' => $user->id,
                    'is_available' => false,
                    'application_status' => 'pending',
                ]);
            }

            return $user;
        });

        if ($user->role === 'groomer') {
            return response()->json([
                'message' => 'Your groomer application has been submitted successfully! Please wait for admin approval before logging in.',
                'application_status' => 'pending',
            ], 201);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Registration successful!',
            'user' => $user,
            'token' => $token,
        ], 201);
    }

    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => [
                'required',
                'email:rfc',
                'regex:/^[A-Z0-9._%+-]+@(gmail\.com|yahoo\.com|hotmail\.com|outlook\.com)$/i',
            ],
            'password' => 'required|string',
        ]);

        $user = User::where('email', $validated['email'])->first();

        if (!$user || !Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'message' => 'Invalid email or password.',
            ], 401);
        }

        if ($user->role === 'groomer') {
            $groomer = GroomerProfile::where('user_id', $user->id)->first();

            if (!$groomer) {
                return response()->json([
                    'message' => 'Your groomer application profile was not found. Please contact the administrator.',
                ], 403);
            }

            if ($groomer->application_status === 'pending') {
                return response()->json([
                    'message' => 'Your groomer application is still waiting for admin approval.',
                ], 403);
            }

            if ($groomer->application_status === 'rejected') {
                return response()->json([
                    'message' => 'Your groomer application was rejected. Please contact the administrator.',
                ], 403);
            }
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Login successful!',
            'user' => $user,
            'token' => $token,
        ]);
    }

    // STEP 1: Send a 6-digit OTP to the registered email.
    public function forgotPassword(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
        ]);

        $user = User::where('email', $validated['email'])->first();

        // Do not reveal whether an account exists.
        if (!$user) {
            return response()->json([
                'message' => 'If that email is registered, a verification code will be sent.',
            ]);
        }

        $otp = (string) random_int(100000, 999999);

        DB::table('password_reset_otps')->updateOrInsert(
            ['email' => $user->email],
            [
                'otp_hash' => Hash::make($otp),
                'expires_at' => now()->addMinutes(5),
                'attempts' => 0,
                'verified_at' => null,
                'reset_token_hash' => null,
                'reset_token_expires_at' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ]
        );

        try {
            Mail::raw(
                "Hello {$user->name},\n\nYour PawCare password reset verification code is:\n\n{$otp}\n\nThis code expires in 5 minutes. Do not share this code with anyone.\n\nIf you did not request this, please ignore this email.\n\nPawCare Team",
                function ($message) use ($user) {
                    $message->to($user->email)
                        ->subject('PawCare Password Reset Verification Code');
                }
            );
        } catch (\Throwable $e) {
            DB::table('password_reset_otps')
                ->where('email', $user->email)
                ->delete();

            report($e);

            return response()->json([
                'message' => 'Unable to send the verification email. Please try again later.',
            ], 500);
        }

        return response()->json([
            'message' => 'If that email is registered, a verification code will be sent.',
        ]);
    }

    // STEP 2: Verify the 6-digit OTP.
    public function verifyOtp(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'otp' => 'required|digits:6',
        ]);

        $record = DB::table('password_reset_otps')
            ->where('email', $validated['email'])
            ->first();

        if (!$record) {
            return response()->json([
                'message' => 'Invalid or expired verification code.',
            ], 422);
        }

        if (now()->greaterThanOrEqualTo($record->expires_at)) {
            DB::table('password_reset_otps')
                ->where('email', $validated['email'])
                ->delete();

            return response()->json([
                'message' => 'Your verification code has expired. Please request a new one.',
            ], 422);
        }

        if ($record->attempts >= 5) {
            DB::table('password_reset_otps')
                ->where('email', $validated['email'])
                ->delete();

            return response()->json([
                'message' => 'Too many incorrect attempts. Please request a new code.',
            ], 429);
        }

        if (!Hash::check($validated['otp'], $record->otp_hash)) {
            DB::table('password_reset_otps')
                ->where('email', $validated['email'])
                ->increment('attempts');

            return response()->json([
                'message' => 'Incorrect verification code.',
            ], 422);
        }

        // Generate a temporary reset token after successful OTP verification.
        $resetToken = bin2hex(random_bytes(32));

        DB::table('password_reset_otps')
            ->where('email', $validated['email'])
            ->update([
                'verified_at' => now(),
                'reset_token_hash' => hash('sha256', $resetToken),
                'reset_token_expires_at' => now()->addMinutes(10),
                'updated_at' => now(),
            ]);

        return response()->json([
            'message' => 'Verification successful. You can now create a new password.',
            'reset_token' => $resetToken,
        ]);
    }

    // STEP 3: Save the new password.
    public function resetPassword(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'reset_token' => 'required|string',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $record = DB::table('password_reset_otps')
            ->where('email', $validated['email'])
            ->whereNotNull('verified_at')
            ->whereNotNull('reset_token_hash')
            ->first();

        if (
            !$record ||
            !$record->reset_token_expires_at ||
            now()->greaterThanOrEqualTo($record->reset_token_expires_at) ||
            !hash_equals(
                $record->reset_token_hash,
                hash('sha256', $validated['reset_token'])
            )
        ) {
            return response()->json([
                'message' => 'Invalid or expired password reset session. Please start again.',
            ], 422);
        }

        $user = User::where('email', $validated['email'])->first();

        if (!$user) {
            return response()->json([
                'message' => 'Account not found.',
            ], 404);
        }

        $user->password = Hash::make($validated['password']);
        $user->save();

        // Revoke existing login tokens after password reset.
        $user->tokens()->delete();

        // Make the reset session unusable.
        DB::table('password_reset_otps')
            ->where('email', $validated['email'])
            ->delete();

        return response()->json([
            'message' => 'Your password has been reset successfully. You can now log in with your new password.',
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logout successful!',
        ]);
    }

    public function me(Request $request)
    {
        return response()->json([
            'user' => $request->user(),
        ]);
    }
}
