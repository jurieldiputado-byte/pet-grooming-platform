<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Pet;
use App\Models\Service;
use App\Models\Appointment;
use App\Models\GroomerProfile;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json([
                'message' => 'Unauthorized. Admin access required.'
            ], 403);
        }

        return response()->json([
            'dashboard' => [
                'total_customers' => User::where('role', 'customer')->count(),

                'total_groomers' => GroomerProfile::count(),

                'total_pets' => Pet::count(),

                'total_services' => Service::count(),

                'total_appointments' => Appointment::count(),

                'pending_appointments' => Appointment::where('status', 'pending')->count(),

                'confirmed_appointments' => Appointment::where('status', 'confirmed')->count(),

                'in_progress_appointments' => Appointment::where('status', 'in_progress')->count(),

                'completed_appointments' => Appointment::where('status', 'completed')->count(),

                'cancelled_appointments' => Appointment::where('status', 'cancelled')->count(),
            ]
        ]);
    }
}