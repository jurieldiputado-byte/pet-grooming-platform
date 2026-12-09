<?php

use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\GroomingRecordController;
use App\Http\Controllers\Api\InquiryController;
use App\Http\Controllers\Api\FeedbackController;
use App\Http\Controllers\Api\AppointmentController;
use App\Http\Controllers\Api\AppointmentReassignmentController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PetController;
use App\Http\Controllers\Api\ServiceController;
use App\Http\Controllers\Api\GroomerController;
use App\Http\Controllers\Api\AvailabilityController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\CustomerController;
use App\Http\Controllers\Api\IncomeReportController;
use App\Http\Controllers\Api\CustomerProfileController;
use App\Http\Controllers\Api\PaymentController;
use Illuminate\Support\Facades\Route;


// =====================================================
// PUBLIC ROUTES
// =====================================================

// Authentication
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Forgot Password - OTP Verification
Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('/verify-otp', [AuthController::class, 'verifyOtp']);
Route::post('/reset-password', [AuthController::class, 'resetPassword']);

// Public Service Browsing
Route::get('/services', [ServiceController::class, 'index']);
Route::get('/services/{id}', [ServiceController::class, 'show']);

// Public Groomer Browsing
Route::get('/groomers', [GroomerController::class, 'index']);
Route::get('/groomers/{id}', [GroomerController::class, 'show']);

// Public Availability Browsing
Route::get('/availabilities', [AvailabilityController::class, 'index']);
Route::get('/availabilities/{id}', [AvailabilityController::class, 'show']);


// =====================================================
// PROTECTED ROUTES
// =====================================================

Route::middleware('auth:sanctum')->group(function () {

    // =================================================
    // NOTIFICATIONS
    // =================================================

    Route::get('/notifications', [NotificationController::class, 'index']);

    Route::patch(
        '/notifications/{id}/read',
        [NotificationController::class, 'markAsRead']
    );

    Route::patch(
        '/notifications/read-all',
        [NotificationController::class, 'markAllAsRead']
    );


    // =================================================
    // ADMIN-ONLY ROUTES
    // =================================================

    Route::middleware('role:admin')->group(function () {

        // Admin Dashboard
        Route::get('/dashboard', [DashboardController::class, 'index']);


        // Income Reports
        Route::get('/income-reports', [IncomeReportController::class, 'index']);


        // Payment Management
        Route::get('/payments', [PaymentController::class, 'index']);

        Route::post(
            '/appointments/{appointmentId}/payment',
            [PaymentController::class, 'store']
        );


        // Customer Management
        Route::get('/customers', [CustomerController::class, 'index']);


        // Service Management
        Route::post('/services', [ServiceController::class, 'store']);

        Route::match(
            ['put', 'patch'],
            '/services/{id}',
            [ServiceController::class, 'update']
        );

        Route::delete('/services/{id}', [ServiceController::class, 'destroy']);


        // Groomer Management
        Route::get(
            '/groomer-applications',
            [GroomerController::class, 'applications']
        );

        Route::patch(
            '/groomers/{id}/approve',
            [GroomerController::class, 'approve']
        );

        Route::patch(
            '/groomers/{id}/reject',
            [GroomerController::class, 'reject']
        );

        Route::post('/groomers', [GroomerController::class, 'store']);

        Route::match(
            ['put', 'patch'],
            '/groomers/{id}',
            [GroomerController::class, 'update']
        );

        Route::delete('/groomers/{id}', [GroomerController::class, 'destroy']);


        // Availability Management
        Route::post('/availabilities', [AvailabilityController::class, 'store']);

        Route::match(
            ['put', 'patch'],
            '/availabilities/{id}',
            [AvailabilityController::class, 'update']
        );

        Route::delete(
            '/availabilities/{id}',
            [AvailabilityController::class, 'destroy']
        );


        // Inquiry Management
        Route::patch(
            '/inquiries/{id}/reply',
            [InquiryController::class, 'reply']
        );


        // Appointment Groomer Reassignment
        Route::get(
            '/appointments/{id}/eligible-groomers',
            [AppointmentReassignmentController::class, 'eligibleGroomers']
        );

        Route::patch(
            '/appointments/{id}/reassign-groomer',
            [AppointmentReassignmentController::class, 'reassign']
        );
    });


    // =================================================
    // CUSTOMER AND ADMIN PROFILE
    // =================================================

    // Shared profile endpoints.
    // CustomerProfileController handles the authenticated user's profile.
    // The controller must enforce the appropriate user permissions.

    Route::get(
        '/my-profile',
        [CustomerProfileController::class, 'show']
    );

    Route::post(
        '/my-profile',
        [CustomerProfileController::class, 'update']
    );


    // =================================================
    // GROOMER PROFILE
    // =================================================

    Route::get(
        '/my-groomer-profile',
        [GroomerController::class, 'myProfile']
    );

    Route::put(
        '/my-groomer-profile',
        [GroomerController::class, 'updateMyProfile']
    );


    // =================================================
    // APPOINTMENT MANAGEMENT
    // =================================================

    Route::get('/appointments', [AppointmentController::class, 'index']);

    Route::post('/appointments', [AppointmentController::class, 'store']);

    Route::get(
        '/appointment-available-slots',
        [AppointmentController::class, 'availableSlots']
    );

    Route::get(
        '/appointments/{id}',
        [AppointmentController::class, 'show']
    );

    Route::patch(
        '/appointments/{id}/status',
        [AppointmentController::class, 'updateStatus']
    );


    // =================================================
    // AUTHENTICATION
    // =================================================

    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/user', [AuthController::class, 'me']);


    // =================================================
    // PET MANAGEMENT
    // =================================================

    Route::apiResource('pets', PetController::class);


    // =================================================
    // CUSTOMER SERVICE DESK - INQUIRIES
    // =================================================

    Route::get('/inquiries', [InquiryController::class, 'index']);

    Route::post('/inquiries', [InquiryController::class, 'store']);

    Route::get('/inquiries/{id}', [InquiryController::class, 'show']);


    // =================================================
    // CUSTOMER FEEDBACK
    // =================================================

    Route::get('/feedback', [FeedbackController::class, 'index']);

    Route::post('/feedback', [FeedbackController::class, 'store']);

    Route::get('/feedback/{id}', [FeedbackController::class, 'show']);


    // =================================================
    // GROOMING RECORDS
    // =================================================

    Route::get(
        '/grooming-records',
        [GroomingRecordController::class, 'index']
    );

    Route::post(
        '/grooming-records',
        [GroomingRecordController::class, 'store']
    );

    Route::get(
        '/grooming-records/{id}',
        [GroomingRecordController::class, 'show']
    );

    Route::patch(
        '/grooming-records/{id}',
        [GroomingRecordController::class, 'update']
    );

});
