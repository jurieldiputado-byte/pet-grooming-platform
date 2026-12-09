<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use Illuminate\Http\Request;

class IncomeReportController extends Controller
{
    public function index(Request $request)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json([
                'message' => 'Unauthorized. Admin access required.'
            ], 403);
        }

        $validated = $request->validate([
            'month' => 'sometimes|integer|min:1|max:12',
            'year' => 'sometimes|integer|min:2000|max:2100',
        ]);

        $month = $validated['month'] ?? now()->month;
        $year = $validated['year'] ?? now()->year;

        // Get completed appointments grouped by date.
        $dailyReports = Appointment::where('status', 'completed')
            ->whereYear('appointment_date', $year)
            ->whereMonth('appointment_date', $month)
            ->selectRaw('DATE(appointment_date) as income_date')
            ->selectRaw('SUM(total_price) as daily_income')
            ->selectRaw('COUNT(*) as completed_appointments')
            ->groupByRaw('DATE(appointment_date)')
            ->orderBy('income_date', 'asc')
            ->get();

        // Calculate total income for the selected month.
        $monthlyTotal = Appointment::where('status', 'completed')
            ->whereYear('appointment_date', $year)
            ->whereMonth('appointment_date', $month)
            ->sum('total_price');

        return response()->json([
            'report' => [
                'month' => (int) $month,
                'year' => (int) $year,
                'monthly_total' => $monthlyTotal,
                'daily_reports' => $dailyReports,
            ]
        ]);
    }
}