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
        // Admin authorization
        if (!$request->user() || $request->user()->role !== 'admin') {
            return response()->json([
                'message' => 'Unauthorized. Admin access required.'
            ], 403);
        }

        /*
        |--------------------------------------------------------------------------
        | BUSINESS INCOME
        |--------------------------------------------------------------------------
        */

        $completedAppointments = Appointment::where('status', 'completed');

        $dailyIncome = (clone $completedAppointments)
            ->whereDate('appointment_date', today())
            ->sum('total_price');

        $monthlyIncome = (clone $completedAppointments)
            ->whereYear('appointment_date', now()->year)
            ->whereMonth('appointment_date', now()->month)
            ->sum('total_price');

        $annualIncome = (clone $completedAppointments)
            ->whereYear('appointment_date', now()->year)
            ->sum('total_price');

        $totalIncome = (clone $completedAppointments)
            ->sum('total_price');

        /*
        |--------------------------------------------------------------------------
        | APPOINTMENT STATISTICS
        |--------------------------------------------------------------------------
        */

        $totalAppointments = Appointment::count();

        $pendingAppointments = Appointment::where('status', 'pending')->count();

        $confirmedAppointments = Appointment::where('status', 'confirmed')->count();

        $inProgressAppointments = Appointment::where('status', 'in_progress')->count();

        $completedCount = Appointment::where('status', 'completed')->count();

        $cancelledAppointments = Appointment::where('status', 'cancelled')->count();

        $cancellationRate = $totalAppointments > 0
            ? round(($cancelledAppointments / $totalAppointments) * 100, 2)
            : 0;

        $completionRate = $totalAppointments > 0
            ? round(($completedCount / $totalAppointments) * 100, 2)
            : 0;

        /*
        |--------------------------------------------------------------------------
        | MONTHLY APPOINTMENT AND INCOME ANALYTICS
        |--------------------------------------------------------------------------
        */

        $currentYear = now()->year;

        $monthlyAppointmentData = Appointment::selectRaw(
            'MONTH(appointment_date) as month_number, COUNT(*) as total'
        )
            ->whereYear('appointment_date', $currentYear)
            ->groupByRaw('MONTH(appointment_date)')
            ->pluck('total', 'month_number');

        $monthlyIncomeData = (clone $completedAppointments)
            ->selectRaw(
                'MONTH(appointment_date) as month_number, SUM(total_price) as total'
            )
            ->whereYear('appointment_date', $currentYear)
            ->groupByRaw('MONTH(appointment_date)')
            ->pluck('total', 'month_number');

        $monthlyAppointments = [];
        $monthlyIncomeTrend = [];

        for ($month = 1; $month <= 12; $month++) {
            $monthLabel = now()
                ->setMonth($month)
                ->startOfMonth()
                ->format('M');

            $monthlyAppointments[] = [
                'month' => $monthLabel,
                'total' => (int) ($monthlyAppointmentData[$month] ?? 0),
            ];

            $monthlyIncomeTrend[] = [
                'month' => $monthLabel,
                'income' => round(
                    (float) ($monthlyIncomeData[$month] ?? 0),
                    2
                ),
            ];
        }

        /*
        |--------------------------------------------------------------------------
        | APPOINTMENT STATUS BREAKDOWN
        |--------------------------------------------------------------------------
        */

        $appointmentStatusBreakdown = [
            [
                'status' => 'Pending',
                'total' => $pendingAppointments,
            ],
            [
                'status' => 'Confirmed',
                'total' => $confirmedAppointments,
            ],
            [
                'status' => 'In Progress',
                'total' => $inProgressAppointments,
            ],
            [
                'status' => 'Completed',
                'total' => $completedCount,
            ],
            [
                'status' => 'Cancelled',
                'total' => $cancelledAppointments,
            ],
        ];

        /*
        |--------------------------------------------------------------------------
        | TODAY'S AND WEEKLY APPOINTMENTS
        |--------------------------------------------------------------------------
        */

        $todayAppointments = Appointment::whereDate(
            'appointment_date',
            today()
        )->count();

        $weeklyAppointments = Appointment::whereBetween(
            'appointment_date',
            [
                now()->startOfWeek()->toDateString(),
                now()->endOfWeek()->toDateString(),
            ]
        )->count();

        /*
        |--------------------------------------------------------------------------
        | CUSTOMER INSIGHTS
        |--------------------------------------------------------------------------
        */

        $totalCustomers = User::where('role', 'customer')->count();

        $newCustomersThisMonth = User::where('role', 'customer')
            ->whereYear('created_at', now()->year)
            ->whereMonth('created_at', now()->month)
            ->count();

        $newCustomersThisYear = User::where('role', 'customer')
            ->whereYear('created_at', now()->year)
            ->count();

        /*
        |--------------------------------------------------------------------------
        | POPULAR SERVICES
        |--------------------------------------------------------------------------
        | Ranked by the number of appointments booked.
        */

        $popularServices = Appointment::query()
            ->selectRaw('service_id, COUNT(*) as total_bookings')
            ->with('service:id,name,price')
            ->whereNotNull('service_id')
            ->groupBy('service_id')
            ->orderByDesc('total_bookings')
            ->limit(5)
            ->get()
            ->map(function ($item) {
                return [
                    'service_id' => $item->service_id,
                    'service_name' => $item->service?->name ?? 'Unknown Service',
                    'price' => (float) ($item->service?->price ?? 0),
                    'total_bookings' => (int) $item->total_bookings,
                ];
            })
            ->values();

        /*
        |--------------------------------------------------------------------------
        | TOP GROOMERS
        |--------------------------------------------------------------------------
        | Ranked by completed appointments.
        */

        $groomerCounts = Appointment::query()
            ->selectRaw('groomer_profile_id, COUNT(*) as completed_count')
            ->where('status', 'completed')
            ->whereNotNull('groomer_profile_id')
            ->groupBy('groomer_profile_id')
            ->orderByDesc('completed_count')
            ->limit(5)
            ->get()
            ->keyBy('groomer_profile_id');

        $topGroomers = GroomerProfile::with('user:id,name')
            ->whereIn('id', $groomerCounts->keys())
            ->get()
            ->map(function ($groomer) use ($groomerCounts) {
                return [
                    'groomer_id' => $groomer->id,
                    'groomer_name' => $groomer->user?->name ?? 'Unknown Groomer',
                    'completed_appointments' => (int) (
                        $groomerCounts[$groomer->id]->completed_count ?? 0
                    ),
                    'specialization' => $groomer->specialization,
                ];
            })
            ->sortByDesc('completed_appointments')
            ->values();

        /*
        |--------------------------------------------------------------------------
        | RECENT APPOINTMENTS
        |--------------------------------------------------------------------------
        | Latest 8 bookings.
        */

        $recentAppointments = Appointment::with([
            'user:id,name',
            'pet:id,name',
            'service:id,name',
            'groomerProfile.user:id,name',
        ])
            ->latest('created_at')
            ->limit(8)
            ->get()
            ->map(function ($appointment) {
                return [
                    'id' => $appointment->id,
                    'customer_name' => $appointment->user?->name ?? 'Unknown Customer',
                    'pet_name' => $appointment->pet?->name ?? 'Unknown Pet',
                    'service_name' => $appointment->service?->name ?? 'Unknown Service',
                    'groomer_name' => $appointment->groomerProfile?->user?->name
                        ?? 'Unassigned',
                    'appointment_date' => $appointment->appointment_date?->format('Y-m-d'),
                    'start_time' => $appointment->start_time,
                    'end_time' => $appointment->end_time,
                    'total_price' => (float) $appointment->total_price,
                    'status' => $appointment->status,
                    'created_at' => $appointment->created_at,
                ];
            })
            ->values();

        /*
        |--------------------------------------------------------------------------
        | FINAL DASHBOARD RESPONSE
        |--------------------------------------------------------------------------
        */

        return response()->json([
            'dashboard' => [

                // System statistics
                'total_customers' => $totalCustomers,
                'total_groomers' => GroomerProfile::count(),
                'total_pets' => Pet::count(),
                'total_services' => Service::count(),
                'total_appointments' => $totalAppointments,

                'pending_appointments' => $pendingAppointments,
                'confirmed_appointments' => $confirmedAppointments,
                'in_progress_appointments' => $inProgressAppointments,
                'completed_appointments' => $completedCount,
                'cancelled_appointments' => $cancelledAppointments,

                // Business income
                'daily_income' => round((float) $dailyIncome, 2),
                'monthly_income' => round((float) $monthlyIncome, 2),
                'annual_income' => round((float) $annualIncome, 2),
                'total_income' => round((float) $totalIncome, 2),

                // Appointment analytics
                'today_appointments' => $todayAppointments,
                'weekly_appointments' => $weeklyAppointments,
                'cancellation_rate' => $cancellationRate,
                'completion_rate' => $completionRate,
                'appointment_status_breakdown' => $appointmentStatusBreakdown,

                // Monthly charts
                'monthly_appointments' => $monthlyAppointments,
                'monthly_income_trend' => $monthlyIncomeTrend,

                // New customer analytics
                'new_customers_this_month' => $newCustomersThisMonth,
                'new_customers_this_year' => $newCustomersThisYear,

                // Popular services
                'popular_services' => $popularServices,

                // Top groomers
                'top_groomers' => $topGroomers,

                // Recent bookings
                'recent_appointments' => $recentAppointments,
            ],
        ]);
    }
}
